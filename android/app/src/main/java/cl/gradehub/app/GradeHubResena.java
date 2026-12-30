package cl.gradehub.app;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.play.core.review.ReviewManager;
import com.google.android.play.core.review.ReviewManagerFactory;

/**
 * La tarjeta de reseña de Google Play. El momento y el tope propio los decide
 * src/app/resena-tienda.js. Play tiene su cuota y no dice si la tarjeta salió ni
 * qué se respondió, y pide no avisar los errores: la app sigue igual.
 */
@CapacitorPlugin(name = "GradeHubResena")
public final class GradeHubResena extends Plugin {
    @PluginMethod
    public void pedir(PluginCall call) {
        ReviewManager play = ReviewManagerFactory.create(getContext());
        play.requestReviewFlow().addOnCompleteListener(pedido -> {
            if (!pedido.isSuccessful() || getActivity() == null) {
                call.reject("Google Play no está disponible.");
                return;
            }
            play.launchReviewFlow(getActivity(), pedido.getResult()).addOnCompleteListener(fin -> call.resolve());
        });
    }
}
