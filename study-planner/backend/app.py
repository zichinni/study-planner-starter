from flask import Flask, request, jsonify
from flask_cors import CORS
import redis
import os  

app = Flask(__name__)
CORS(app)

r = redis.Redis(
    host='redis',
    port=6379,
    password=os.environ.get('REDIS_PASSWORD'),
    decode_responses=True
)

@app.route('/tasks', methods=['GET'])
def get_tasks():
    tasks = r.lrange('tasks', 0, -1)
    return jsonify(tasks)

@app.route('/tasks', methods=['POST'])
def add_task():
    data = request.get_json() or {}
    task = data.get('task')

    if not task:
        return jsonify({'error': 'Task is required'}), 400

    r.rpush('tasks', task)
    return jsonify({'message': 'Task added successfully'})

@app.route('/tasks/<int:index>', methods=['DELETE'])
def delete_task(index):
    tasks = r.lrange('tasks', 0, -1)

    if index < 0 or index >= len(tasks):
        return jsonify({'error': 'Invalid task index'}), 404

    r.delete('tasks')

    for i, task in enumerate(tasks):
        if i != index:
            r.rpush('tasks', task)

    return jsonify({'message': 'Task deleted'})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
