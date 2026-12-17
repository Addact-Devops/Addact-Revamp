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
    {
      method: "GET",
      path: "/site-search/ranking",
      handler: "site-search.getRanking",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/site-search/ranking",
      handler: "site-search.saveRanking",
      config: { auth: false },
    },
  ],
};
