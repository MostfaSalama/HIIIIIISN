const fs = require('fs');
const path = require('path');

// يطبّق إصلاحات الأندرويد على منصة جديدة (بعد cap add):
// 1) قفل WebView لمنع التمرير المرن خارج حدود الشاشة
// 2) التأكد من عدم وجود أيقونات ديناميكية (aliases) في المانيفست

const root = path.join(__dirname, '..');

const MAIN_ACTIVITY = `package com.hissn.azkar;

import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        lockWebView();
    }

    private void lockWebView() {
        try {
            WebView wv = bridge != null ? bridge.getWebView() : null;
            if (wv != null) {
                wv.setOverScrollMode(View.OVER_SCROLL_NEVER);
                wv.setVerticalScrollBarEnabled(false);
                wv.setHorizontalScrollBarEnabled(false);
            }
        } catch (Exception e) {
            // ignore
        }
    }
}
`;

const mainActivityPath = path.join(root, 'android', 'app', 'src', 'main', 'java', 'com', 'hissn', 'azkar', 'MainActivity.java');
if (fs.existsSync(mainActivityPath)) {
  fs.writeFileSync(mainActivityPath, MAIN_ACTIVITY.replace(/\n/g, '\r\n'), 'utf8');
  console.log('MainActivity patched (lockWebView)');
} else {
  console.error('MainActivity.java not found — run npx cap add android first');
  process.exit(1);
}

// إزالة أي activity-alias إن وُجدت (نظام الأيقونة الموحدة)
const manifestPath = path.join(root, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let m = fs.readFileSync(manifestPath, 'utf8');
  const before = m;
  m = m.replace(/<!--.*?-->/gs, '');
  m = m.replace(/<activity-alias[\s\S]*?<\/activity-alias>/g, '');
  if (m !== before) {
    fs.writeFileSync(manifestPath, m, 'utf8');
    console.log('AndroidManifest cleaned (aliases removed)');
  } else {
    console.log('AndroidManifest already clean');
  }
}
