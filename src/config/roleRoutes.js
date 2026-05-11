const roleRoutes = {
  admin: {
    allowedRoutes: [
      "/",
      "/map",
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
