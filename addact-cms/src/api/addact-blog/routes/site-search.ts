export default {
  routes: [
    {
      method: "POST",
      path: "/site-search/rebuild-index",
      handler: "site-search.rebuild",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/site-search/data",
      handler: "site-search.getData",
      config: { auth: false },
    },
  ],
};
