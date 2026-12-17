import React from "react";
import { Database } from "@strapi/icons";

const PLUGIN_ID = "elasticsearch-sync";

export default {
  register(app: any) {
    app.addMenuLink({
      to: `plugins/${PLUGIN_ID}`,
      icon: Database,
      intlLabel: {
        id: `${PLUGIN_ID}.plugin.name`,
        defaultMessage: "Elasticsearch",
      },
      Component: async () => {
        const { HomePage } = await import("./pages/HomePage");
        return HomePage;
      },
    });

    app.registerPlugin({
      id: PLUGIN_ID,
      name: PLUGIN_ID,
    });
  },
};
