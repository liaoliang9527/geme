package studio.reef.dive;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
public class Dive extends Activity {
 WebView game;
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
 }
 public void onBackPressed(){game.evaluateJavascript("back()",null);}
 protected void onPause(){game.evaluateJavascript("pauseGame()",null);game.onPause();super.onPause();}
 protected void onResume(){super.onResume();game.onResume();}
 public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus);if(focus)getWindow().getDecorView().setSystemUiVisibility(5894);}
}
