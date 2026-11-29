package app.simsec.eczane;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.widget.RemoteViews;

/** Şerit widget (4×1): sağdaki harita düğmesi en yakın nöbetçiye yol tarifini başlatır; geri kalanı uygulamayı listeyle açar. */
public class SeritWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) {
            RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_serit);
            v.setOnClickPendingIntent(R.id.w_ac, WidgetPlugin.niyet(c, "liste", 21));
            v.setOnClickPendingIntent(R.id.w_git, WidgetPlugin.niyet(c, "enyakin", 22));
            m.updateAppWidget(id, v);
        }
    }
}
