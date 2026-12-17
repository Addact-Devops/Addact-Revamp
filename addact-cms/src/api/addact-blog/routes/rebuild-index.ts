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
      path: "/addact-blogs/index-data",
      handler: "rebuild-index.getIndexData",
      config: {
        auth: false,
      },
    },
  ],
};
