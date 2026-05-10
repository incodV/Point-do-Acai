const { createApp } = require("./src/server");

createApp()
  .then(({ server, port }) => {
    server.listen(port, () => {
      console.log(`Point do Acai online em http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Falha ao iniciar o servidor:", error);
    process.exit(1);
  });
