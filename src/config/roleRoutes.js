const roleRoutes = {
  admin: {
    allowedRoutes: [
      "/",
      "/map",
      "/fleet",
      "/sensors",
      "/irrigation",
      "/page"
    ]
  },

  farmer: {
    allowedRoutes: [
      "/",
      "/sensors",
      "/irrigation",
      "/page"
    ]
  },

  analyst: {
    allowedRoutes: [
      "/",
      "/map",
      "/page"
    ]
  }
};

export default roleRoutes;