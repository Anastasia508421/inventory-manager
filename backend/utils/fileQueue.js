const queues = new Map();

function enqueueWrite(filePath, task) {
  const currentQueue = queues.get(filePath) || Promise.resolve();
  const nextTask = currentQueue.then(() => task());
  queues.set(
    filePath,
    nextTask.catch(() => {})
  );
  return nextTask;
}

module.exports = { enqueueWrite };
