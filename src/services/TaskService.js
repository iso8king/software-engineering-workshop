/**
 * Enhanced Task Service - Day 2 Implementation
 * Coordinates between repositories and provides business logic
 */
class TaskService {
    constructor(taskRepository, userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
        this.listeners = new Set();
    }
    
    addListener(listener) {
        this.listeners.add(listener);
    }
    
    removeListener(listener) {
        this.listeners.delete(listener);
    }
    
    notifyListeners(eventType, data) {
        this.listeners.forEach(listener => {
            try {
                listener(eventType, data);
            } catch (error) {
                console.error('Error in task service listener:', error);
            }
        });
    }
    
    async createTask(taskData) {
        try {
            // Validate user exists
            const user = await this.userRepository.findById(taskData.userId);
            if (!user) {
                throw new Error('User not found');
            }
            
            // Create task instance
            const task = new Task(taskData.title, taskData.description, taskData.userId, taskData);
            
            // Save through repository
            const savedTask = await this.taskRepository.create(task);
            
            this.notifyListeners('taskCreated', savedTask);
            return savedTask;
        } catch (error) {
            this.notifyListeners('error', { operation: 'createTask', error: error.message });
            throw error;
        }
    }
    
    async getTaskById(taskId) {
        return await this.taskRepository.findById(taskId);
    }
    
    async updateTask(taskId, updates) {
        try {
            const updatedTask = await this.taskRepository.update(taskId, updates);
            if (updatedTask) {
                this.notifyListeners('taskUpdated', updatedTask);
            }
            return updatedTask;
        } catch (error) {
            this.notifyListeners('error', { operation: 'updateTask', error: error.message });
            throw error;
        }
    }
    
    async deleteTask(taskId) {
        try {
            const success = await this.taskRepository.delete(taskId);
            if (success) {
                this.notifyListeners('taskDeleted', { taskId });
            }
            return success;
        } catch (error) {
            this.notifyListeners('error', { operation: 'deleteTask', error: error.message });
            throw error;
        }
    }
    
    async getTasksForUser(userId) {
        return await this.taskRepository.findAll({ userId });
    }
    
    async getPendingTasks(userId) {
        return await this.taskRepository.findAll({ userId, completed: false });
    }
    
    async getCompletedTasks(userId) {
        return await this.taskRepository.findAll({ userId, completed: true });
    }
    
    async getOverdueTasks(userId) {
        const allTasks = await this.taskRepository.findAll({ userId });
        return allTasks.filter(task => task.isOverdue);
    }
    
    async getTasksByPriority(userId, priority) {
        return await this.taskRepository.findAll({ userId, priority });
    }
    
    async getTasksByCategory(userId, category) {
        return await this.taskRepository.findAll({ userId, category });
    }
    
    async getTasksAssignedToUser(userId) {
        return await this.taskRepository.findAll({ assignedTo: userId });
    }
    
    async searchTasks(userId, query) {
        const userTasks = await this.taskRepository.findAll({ userId });
        return userTasks.filter(task => 
            task.title.toLowerCase().includes(query.toLowerCase()) ||
            task.description.toLowerCase().includes(query.toLowerCase()) ||
            task.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
        );
    }
    
    async getTaskStats(userId) {
        return await this.taskRepository.getStatistics(userId);
    }
}
