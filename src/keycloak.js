import Keycloak from 'keycloak-js';

const keycloak = new Keycloak({
  url: 'https://keycloak.cropwise.garden',
  realm: 'smartfarm',
  clientId: 'c3-web-app',
});

let _initPromise = null;

export function initKeycloak() {
  if (!_initPromise) {
    _initPromise = keycloak.init({
      onLoad: 'login-required',
      checkLoginIframe: false,
      pkceMethod: 'S256',
    });
  }
  return _initPromise;
}

export default keycloak;
