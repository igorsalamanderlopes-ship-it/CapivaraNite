/* Servidores públicos usados só para juntar a sala. Durante a partida, os aparelhos falam direto entre si. */
window.CONFIG = { prefixo: 'capivaranite/v1/', servidores: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'],
  ice: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] };
