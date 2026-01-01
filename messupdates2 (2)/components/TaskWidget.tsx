
import React, { useState, useRef } from 'react';
import { Task } from '../types';

interface TaskWidgetProps {
    tasks: Task[];
    onAddTask: (text: string, assignedTo: string, image?: string) => void;
    onToggleTask: (id: string) => void;
    onDeleteTask: (id: string) => void;
    isAdmin: boolean;
}

export const TaskWidget: React.FC<TaskWidgetProps> = ({ tasks, onAddTask, onToggleTask, onDeleteTask, isAdmin }) => {
    const [newTaskText, setNewTaskText] = useState("");
    const [assignedTo, setAssignedTo] = useState("All");
    const [taskImage, setTaskImage] = useState<string | undefined>(undefined);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                setTaskImage(ev.target?.result as string);
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const handleAdd = () => {
        if (newTaskText.trim()) {
            onAddTask(newTaskText, assignedTo, taskImage);
            setNewTaskText("");
            setTaskImage(undefined);
            if(fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    const clearImage = () => {
        setTaskImage(undefined);
        if(fileInputRef.current) fileInputRef.current.value = "";
    };

    return (
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 h-full flex flex-col">
            <h3 className="font-bold text-slate-700 dark:text-slate-200 mb-4 flex items-center gap-2 text-lg">
                <span className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600"><i className="fas fa-tasks"></i></span>
                Tasks & Assignments
            </h3>
            
            <div className="flex-1 overflow-y-auto space-y-3 mb-4 pr-1 custom-scrollbar">
                {tasks.length === 0 ? (
                    <div className="text-center text-slate-400 text-sm italic py-10 bg-slate-50 dark:bg-slate-900/50 rounded-xl border-dashed border-2 border-slate-200 dark:border-slate-700">
                        No active tasks
                    </div>
                ) : (
                    tasks.map(task => (
                        <div key={task.id} className={`group relative p-3 rounded-xl border transition-all ${task.isCompleted ? 'bg-slate-50 border-slate-100 opacity-60' : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 hover:shadow-md'}`}>
                            <div className="flex items-start gap-3">
                                <button onClick={() => isAdmin && onToggleTask(task.id)} className={`mt-1 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${task.isCompleted ? 'bg-green-500 border-green-500 text-white' : 'bg-transparent border-slate-300 hover:border-green-500'}`} disabled={!isAdmin}>
                                    {task.isCompleted && <i className="fas fa-check text-[10px]"></i>}
                                </button>
                                <div className="flex-1">
                                    <p className={`text-sm font-medium leading-tight ${task.isCompleted ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-100'}`}>{task.text}</p>
                                    
                                    {/* Task Image Attachment */}
                                    {task.image && (
                                        <div className="mt-2 w-full h-24 rounded-lg overflow-hidden border border-slate-200 cursor-pointer hover:opacity-90" onClick={() => {const w = window.open(""); w?.document.write(`<img src="${task.image}" style="width:100%"/>`)}}>
                                            <img src={task.image} className="w-full h-full object-cover" alt="Task attachment" />
                                        </div>
                                    )}

                                    <div className="flex justify-between items-center mt-2">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${task.assignedTo === 'All' ? 'bg-slate-100 text-slate-600' : 'bg-indigo-100 text-indigo-700'}`}>
                                            {task.assignedTo}
                                        </span>
                                        <span className="text-[10px] text-slate-400">{new Date().toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>
                            {isAdmin && <button onClick={() => onDeleteTask(task.id)} className="absolute top-2 right-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"><i className="fas fa-trash"></i></button>}
                        </div>
                    ))
                )}
            </div>

            {isAdmin && (
                <div className="mt-auto border-t pt-4 dark:border-slate-700">
                    <input 
                        type="text" 
                        value={newTaskText} 
                        onChange={(e) => setNewTaskText(e.target.value)}
                        placeholder="Add new task..." 
                        className="w-full text-sm p-3 border rounded-xl mb-2 bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    
                    {/* Image Preview Area */}
                    {taskImage && (
                        <div className="relative mb-3 inline-block animate-fade-in-up">
                            <img src={taskImage} className="h-16 w-16 rounded-lg border-2 border-indigo-200 object-cover" alt="Preview" />
                            <button 
                                onClick={clearImage}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs shadow-md hover:bg-red-600 transition-colors"
                                title="Remove Image"
                            >
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                    )}

                    <div className="flex gap-2 items-center">
                        <select 
                            value={assignedTo} 
                            onChange={(e) => setAssignedTo(e.target.value)}
                            className="text-xs p-2 border rounded-lg bg-slate-50 dark:bg-slate-900 dark:border-slate-600 dark:text-white focus:outline-none"
                        >
                            <option value="All">Everyone</option>
                            <option value="Manager">Manager</option>
                            <option value="Chief">Chief</option>
                        </select>
                        
                        {/* Image Upload Button */}
                        <label className={`cursor-pointer text-slate-400 hover:text-indigo-500 transition-colors p-2 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 relative ${taskImage ? 'text-indigo-500 bg-indigo-50' : ''}`}>
                            <i className="fas fa-image text-lg"></i>
                            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
                        </label>

                        <button onClick={handleAdd} className="bg-indigo-600 text-white text-xs font-bold px-4 py-2 rounded-lg hover:bg-indigo-700 shadow-md ml-auto transition-transform hover:scale-105">
                            Add Task
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
