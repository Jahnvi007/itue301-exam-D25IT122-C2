// Global middleware: logs every request that reaches the server
function requestLogger(req, res, next) {
  const start = Date.now();

  // "finish" fires when the response has been sent, so status code and time are known
  res.on("finish", () => {
    const responseTime = Date.now() - start;
    console.log(
      `[${req.method}] [${req.path}] [${res.statusCode}] [${responseTime}ms]`
    );
  });

  next();
}

export default requestLogger;