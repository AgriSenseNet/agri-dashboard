const roleRoutes = {
  admin: {
    allowedRoutes: [
      "/",
      "/map",
      "/zones",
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
      "/zones",
      "/irrigation",
      "/alerts",
      "/page"
    ]
  },

  analyst: {
    allowedRoutes: [
      "/",
      "/map",
      "/zones",
      "/alerts",
      "/page"
    ]
  }
};

export default roleRoutes;
