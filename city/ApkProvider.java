package studio.watch.block;
import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

public class ApkProvider extends ContentProvider {
 public boolean onCreate(){return true;}
 private File apkFile(){return new File(getContext().getCacheDir(),"update.apk");}
 public Cursor query(Uri u,String[] cols,String s,String[] a,String o){
  File f=apkFile();
  if(cols==null||cols.length==0)cols=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
  MatrixCursor c=new MatrixCursor(cols,1);
  Object[] row=new Object[cols.length];
  for(int i=0;i<cols.length;i++){
   if(OpenableColumns.DISPLAY_NAME.equals(cols[i]))row[i]="BlockZero-update.apk";
   else if(OpenableColumns.SIZE.equals(cols[i]))row[i]=f.length();
  }
  c.addRow(row);
  return c;
 }
 public String getType(Uri u){return "application/vnd.android.package-archive";}
 public ParcelFileDescriptor openFile(Uri u,String mode) throws FileNotFoundException{
  if(!"r".equals(mode))throw new SecurityException("Read-only provider");
  File f=apkFile();
  if(!f.exists())throw new FileNotFoundException("APK not found");
  return ParcelFileDescriptor.open(f,ParcelFileDescriptor.MODE_READ_ONLY);
 }
 public Uri insert(Uri u,ContentValues v){return null;}
 public int delete(Uri u,String s,String[] a){return 0;}
 public int update(Uri u,ContentValues v,String s,String[] a){return 0;}
}
