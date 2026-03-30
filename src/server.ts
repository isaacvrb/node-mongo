import { app } from './app';
import { mongoConnect } from './database/mongo';

const port = process.env.PORT || 3000;

mongoConnect();

app.listen(port, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${port}`);
});
