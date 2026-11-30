package app.simsec.eczane;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

/** Şerit widget (4×1): sağdaki harita düğmesi en yakın nöbetçiye yol tarifini başlatır; geri kalanı uygulamayı listeyle açar. */
public class SeritWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        WidgetPlugin.kur(c, m, ids, R.layout.widget_serit, "enyakin", 21, true);
    }
}
