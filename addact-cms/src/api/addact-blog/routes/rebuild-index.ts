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
  ],
};
