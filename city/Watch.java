package studio.watch.block;
import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import org.json.JSONObject;

public class Watch extends Activity {
 static final String UPDATE_URL="https://zygll.oss-cn-shanghai.aliyuncs.com/version.json";
 WebView game;
 boolean pendingInstall;
 volatile boolean downloading;

 public void onCreate(Bundle b){
  super.onCreate(b);
  game=new WebView(this);
  game.setBackgroundColor(0xff06213f);
  game.getSettings().setJavaScriptEnabled(true);
  game.getSettings().setDomStorageEnabled(true);
  game.getSettings().setAllowFileAccess(false);
  game.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
  });
  setContentView(game);
  game.loadUrl("file:///android_asset/index.html");
  checkUpdate();
 }

 private int currentVersionCode(){
  try{return getPackageManager().getPackageInfo(getPackageName(),0).versionCode;}
  catch(Exception e){return Integer.MAX_VALUE;}
 }

 private void checkUpdate(){
  Thread t=new Thread(()->{
   HttpURLConnection conn=null;
   try{
    URL url=new URL(UPDATE_URL+"?t="+System.currentTimeMillis());
    conn=(HttpURLConnection)url.openConnection();
    conn.setConnectTimeout(4000);
    conn.setReadTimeout(5000);
    conn.setUseCaches(false);
    if(conn.getResponseCode()!=200)return;
    ByteArrayOutputStream out=new ByteArrayOutputStream();
    try(InputStream in=conn.getInputStream()){
     byte[] buf=new byte[4096];int n;
     while((n=in.read(buf))>0)out.write(buf,0,n);
    }
    JSONObject j=new JSONObject(out.toString("UTF-8"));
    int remote=j.optInt("versionCode",0);
    String name=j.optString("versionName","");
    String apkUrl=j.optString("apkUrl","");
    String sha256=j.optString("sha256","").trim().toLowerCase();
    String notes=j.optString("changelog","发现新版本，建议更新。");
    boolean force=j.optBoolean("force",false);
    if(remote>currentVersionCode()&&apkUrl.startsWith("https://")){
     runOnUiThread(()->{if(!isFinishing())promptUpdate(name,notes,apkUrl,sha256,force);});
    }
   }catch(Exception ignored){
   }finally{if(conn!=null)conn.disconnect();}
  });
  t.setDaemon(true);
  t.start();
 }

 private void promptUpdate(String name,String notes,String apkUrl,String sha256,boolean force){
  AlertDialog.Builder b=new AlertDialog.Builder(this,android.R.style.Theme_DeviceDefault_Dialog_Alert)
   .setTitle("发现新版本 "+name)
   .setMessage(notes)
   .setCancelable(!force)
   .setPositiveButton("立即更新",(d,w)->downloadAndInstall(apkUrl,sha256,name));
  if(!force)b.setNegativeButton("暂不更新",null);
  b.show();
 }

 private void downloadAndInstall(String apkUrl,String expectedSha,String name){
  if(downloading)return;
  downloading=true;
  LinearLayout box=new LinearLayout(this);
  box.setOrientation(LinearLayout.VERTICAL);
  int pad=(int)(20*getResources().getDisplayMetrics().density);
  box.setPadding(pad,pad,pad,pad);
  ProgressBar bar=new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);
  bar.setMax(100);
  TextView status=new TextView(this);
  status.setText("正在连接下载 "+name+" ...");
  status.setPadding(0,pad/2,0,0);
  box.addView(bar);
  box.addView(status);
  AlertDialog dlg=new AlertDialog.Builder(this,android.R.style.Theme_DeviceDefault_Dialog_Alert)
   .setTitle("下载更新 "+name)
   .setView(box)
   .setCancelable(false)
   .show();

  Thread t=new Thread(()->{
   HttpURLConnection conn=null;
   File tmp=new File(getCacheDir(),"update.apk.tmp");
   File target=new File(getCacheDir(),"update.apk");
   try{
    conn=(HttpURLConnection)new URL(apkUrl).openConnection();
    conn.setConnectTimeout(8000);
    conn.setReadTimeout(15000);
    conn.setInstanceFollowRedirects(true);
    if(conn.getResponseCode()!=200)throw new IOException("HTTP "+conn.getResponseCode());
    long total=conn.getContentLengthLong(),done=0;
    MessageDigest md=MessageDigest.getInstance("SHA-256");
    try(InputStream in=conn.getInputStream();FileOutputStream fos=new FileOutputStream(tmp)){
     byte[] buf=new byte[16384];int n;long lastUi=0;
     while((n=in.read(buf))>0){
      fos.write(buf,0,n);
      md.update(buf,0,n);
      done+=n;
      long now=SystemClock.uptimeMillis();
      if(now-lastUi>120||done==total){
       lastUi=now;
       final long dBytes=done;
       final int pct=total>0?(int)(done*100/total):0;
       runOnUiThread(()->{
        if(total>0){
         bar.setIndeterminate(false);bar.setProgress(pct);
         status.setText(String.format("已下载 %.1f / %.1f MB (%d%%)",dBytes/1048576f,total/1048576f,pct));
        }else{
         bar.setIndeterminate(true);
         status.setText(String.format("已下载 %.1f MB",dBytes/1048576f));
        }
       });
      }
     }
    }
    if(expectedSha.length()==64){
     byte[] dig=md.digest();
     StringBuilder hex=new StringBuilder(64);
     for(byte v:dig)hex.append(String.format("%02x",v&0xff));
     if(!expectedSha.equals(hex.toString()))throw new SecurityException("SHA-256 mismatch");
    }
    if(target.exists())target.delete();
    if(!tmp.renameTo(target))throw new IOException("Rename failed");
    runOnUiThread(()->{
     dlg.dismiss();
     downloading=false;
     triggerInstall();
    });
   }catch(Exception e){
    if(tmp.exists())tmp.delete();
    runOnUiThread(()->{
     dlg.dismiss();
     downloading=false;
     Toast.makeText(this,e instanceof SecurityException?"安装包校验失败，请重试":"下载失败，请检查网络后重试",Toast.LENGTH_LONG).show();
    });
   }finally{if(conn!=null)conn.disconnect();}
  });
  t.setDaemon(true);
  t.start();
 }

 private void triggerInstall(){
  if(!getPackageManager().canRequestPackageInstalls()){
   pendingInstall=true;
   new AlertDialog.Builder(this,android.R.style.Theme_DeviceDefault_Dialog_Alert)
    .setTitle("需要安装权限")
    .setMessage("首次应用内更新需允许「零点街区」安装未知应用，开启后返回即可自动安装。")
    .setPositiveButton("去开启",(d,w)->{
     Intent i=new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+getPackageName()));
     startActivity(i);
    })
    .setNegativeButton("取消",(d,w)->pendingInstall=false)
    .show();
   return;
  }
  pendingInstall=false;
  Uri uri=Uri.parse("content://"+getPackageName()+".apkprovider/update.apk");
  Intent i=new Intent(Intent.ACTION_VIEW);
  i.setDataAndType(uri,"application/vnd.android.package-archive");
  i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_GRANT_READ_URI_PERMISSION);
  startActivity(i);
 }

 public void onBackPressed(){game.evaluateJavascript("back()",v->{if("true".equals(v))moveTaskToBack(true);});}
 protected void onPause(){game.evaluateJavascript("pauseGame()",null);game.onPause();super.onPause();}
 protected void onResume(){
  super.onResume();
  game.onResume();
  if(pendingInstall&&getPackageManager().canRequestPackageInstalls())triggerInstall();
 }
 public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus);if(focus)getWindow().getDecorView().setSystemUiVisibility(5894);}
}
