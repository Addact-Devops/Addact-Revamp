export default {
  routes: [
    {
      method: "POST",
      path: "/addact-blogs/rebuild-index",
      handler: "rebuild-index.rebuild",
      config: {
        auth: false,
      },
    },
    {
      method: "GET",
      path: "/es-blogs-index-data",
      handler: "rebuild-index.getIndexData",
      config: {
        auth: false,
      },
    },
    {
      method: "GET",
      path: "/es-blogs-ranking",
      handler: "rebuild-index.getRanking",
      config: {
        auth: false,
      },
    },
    {
      method: "POST",
      path: "/es-blogs-ranking",
      handler: "rebuild-index.saveRanking",
      config: {
        auth: false,
      },
    },
  ],
};
