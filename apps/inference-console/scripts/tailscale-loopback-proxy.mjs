import net from 'node:net';

const loopbackAddress = '127.0.0.1';
const loopbackPort = 18_080;
const applicationPort = 3_001;
const applicationAddress = process.env.INFERENCE_CONSOLE_INGRESS_APP_IP;

if (net.isIP(applicationAddress) !== 4) {
  process.exit(1);
}

const server = net.createServer((client) => {
  if (client.remoteAddress !== loopbackAddress) {
    client.destroy();
    return;
  }

  const upstream = net.createConnection({ host: applicationAddress, port: applicationPort });
  client.pipe(upstream);
  upstream.pipe(client);

  client.on('error', () => upstream.destroy());
  upstream.on('error', () => client.destroy());
  client.on('close', () => upstream.destroy());
  upstream.on('close', () => client.destroy());
});

server.on('error', () => process.exit(1));
server.listen(loopbackPort, loopbackAddress);
