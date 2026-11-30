package kz.melnitsa.ppr;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.webkit.*;
import android.widget.FrameLayout;
import java.io.*;
import java.util.Collections;

public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;
    private PermissionRequest pending;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(0xff202426);
        getWindow().setStatusBarColor(0xff202426);
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(0xff202426);
        frame.addView(web);
        setContentView(frame);
        if (android.os.Build.VERSION.SDK_INT >= 35) {
            getWindow().setDecorFitsSystemWindows(false);
            frame.setOnApplyWindowInsetsListener((v,insets) -> {
                android.graphics.Insets bars=insets.getInsets(android.view.WindowInsets.Type.systemBars() | android.view.WindowInsets.Type.displayCutout() | android.view.WindowInsets.Type.ime());
                v.setPadding(bars.left,bars.top,bars.right,bars.bottom);
                return android.view.WindowInsets.CONSUMED;
            });
        }
        frame.requestApplyInsets();
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){
                return !HOST.equals(request.getUrl().getHost()) || !"https".equals(request.getUrl().getScheme());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest req){
                String path=req.getUrl().getPath();
                if (HOST.equals(req.getUrl().getHost()) && path!=null && !path.contains("..")) {
                    if (path.equals("/")) path="/index.html";
                    String mime=path.endsWith(".woff2")?"font/woff2":path.endsWith(".js")?"text/javascript":path.endsWith(".css")?"text/css":path.endsWith(".svg")?"image/svg+xml":path.endsWith(".png")?"image/png":path.endsWith(".webmanifest")?"application/manifest+json":"text/html";
                    try { return new WebResourceResponse(mime,"UTF-8",getAssets().open(path.substring(1))); }
                    catch(IOException ignored) { }
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public void onPermissionRequest(PermissionRequest request){
                if (!HOST.equals(request.getOrigin().getHost()) || !java.util.Arrays.asList(request.getResources()).contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) {request.deny();return;}
                if(checkSelfPermission(Manifest.permission.CAMERA)==PackageManager.PERMISSION_GRANTED) {
                    request.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                } else {
                    if(pending!=null)pending.deny();
                    pending=request;
                    requestPermissions(new String[]{Manifest.permission.CAMERA},41);
                }
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest request){if(pending==request)pending=null;}
        });
        web.loadUrl("https://"+HOST+"/index.html");
    }
    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results){
        super.onRequestPermissionsResult(code,permissions,results);
        if(code==41 && pending!=null){
            if(results.length>0 && results[0]==PackageManager.PERMISSION_GRANTED)pending.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
            else pending.deny();
            pending=null;
        }
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("Boolean(window.pprBack && window.pprBack())",result->{ if(!"true".equals(result))super.onBackPressed(); });
    }
    @Override protected void onDestroy(){web.destroy();super.onDestroy();}
}
