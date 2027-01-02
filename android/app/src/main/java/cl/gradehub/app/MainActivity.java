package cl.gradehub.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(GradeHubCanvas.class);
        registerPlugin(GradeHubMoodle.class);
        registerPlugin(GradeHubPortalUC.class);
        registerPlugin(GradeHubFEN.class);
        registerPlugin(GradeHubUAI.class);
        registerPlugin(GradeHubCompartir.class);
        registerPlugin(GradeHubResena.class);
        super.onCreate(savedInstanceState);
    }
}
