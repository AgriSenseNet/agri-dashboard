const roleRoutes = {
  admin: {
    allowedRoutes: [
      "/",
      "/map",
      "/fleet",
      "/sensors",
      "/irrigation",
      "/alerts",
      "/page"
    ]
  },

  farmer: {
    allowedRoutes: [
      "/",
      "/sensors",
      "/irrigation",
      "/alerts",
      "/page"
    ]
  },

  analyst: {
    allowedRoutes: [
      "/",
      "/map",
      "/alerts",
      "/page"
    ]
  }
};

export default roleRoutes;
