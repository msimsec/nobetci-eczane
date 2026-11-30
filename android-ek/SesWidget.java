package app.simsec.eczane;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/** Widget (2×1): solda simge (uygulamayı açar), sağda mikrofon düğmesi (uygulama açılır, sesli arama başlar). */
public class SesWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        WidgetPlugin.kur(c, m, ids, R.layout.widget_ses, "ses", 41, true);
    }
}
