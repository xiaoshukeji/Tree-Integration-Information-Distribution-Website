#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
树融信息集散网站后端服务器
使用Flask提供RESTful API
"""

from flask import Flask, request, jsonify, send_from_directory, session
from flask_cors import CORS
import sqlite3
import os
import json
from datetime import datetime
import user_agents
import ipaddress
import requests
from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps

app = Flask(__name__, static_folder='../dist', static_url_path='')
app.secret_key = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
CORS(app, supports_credentials=True)

# 数据库文件路径
DB_PATH = 'data/info.db'

# 确保数据目录存在
os.makedirs('data', exist_ok=True)

def init_db():
    """初始化数据库"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # 创建信息表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS infos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            content TEXT,
            type TEXT NOT NULL,
            drive_link TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # 创建访问记录表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS access_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            action_type TEXT NOT NULL,
            ip_address TEXT NOT NULL,
            location TEXT,
            device TEXT,
            browser TEXT,
            info_id INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (info_id) REFERENCES infos(id)
        )
    ''')
    
    # 创建管理员密码表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS admin_password (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # 设置固定密码 "Wanghanduo200910"
    cursor.execute('SELECT COUNT(*) FROM admin_password')
    if cursor.fetchone()[0] == 0:
        fixed_password = 'Wanghanduo200910'
        password_hash = generate_password_hash(fixed_password)
        cursor.execute('''
            INSERT INTO admin_password (password_hash, created_at, updated_at)
            VALUES (?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        ''', (password_hash,))
    
    conn.commit()
    conn.close()

def get_client_ip():
    """获取客户端IP地址"""
    if request.headers.get('X-Forwarded-For'):
        ip = request.headers.get('X-Forwarded-For').split(',')[0].strip()
    elif request.headers.get('X-Real-IP'):
        ip = request.headers.get('X-Real-IP')
    else:
        ip = request.remote_addr
    return ip

def get_user_agent_info():
    """解析User-Agent获取设备和浏览器信息"""
    ua_string = request.headers.get('User-Agent', '')
    ua = user_agents.parse(ua_string)
    
    device = '未知'
    if ua.is_mobile:
        device = '移动设备'
    elif ua.is_tablet:
        device = '平板电脑'
    elif ua.is_pc:
        device = '电脑'
    
    browser = f"{ua.browser.family} {ua.browser.version_string or ''}".strip()
    if not browser or browser == 'Other':
        browser = '未知浏览器'
    
    return device, browser

def get_ip_location(ip):
    """获取IP地址对应的地理位置（使用免费API）"""
    try:
        # 跳过本地IP
        if ip.startswith('127.') or ip.startswith('192.168.') or ip.startswith('10.') or ip.startswith('172.'):
            return '本地网络'
        
        # 使用ip-api.com免费服务（限制：45次/分钟）
        response = requests.get(f'http://ip-api.com/json/{ip}?lang=zh-CN', timeout=3)
        if response.status_code == 200:
            data = response.json()
            if data.get('status') == 'success':
                parts = []
                if data.get('city'):
                    parts.append(data['city'])
                if data.get('regionName'):
                    parts.append(data['regionName'])
                if data.get('country'):
                    parts.append(data['country'])
                return ', '.join(parts) if parts else '未知位置'
    except Exception as e:
        print(f"获取IP位置失败: {e}")
    
    return '未知位置'

def log_access(action_type, info_id=None):
    """记录访问日志"""
    ip = get_client_ip()
    device, browser = get_user_agent_info()
    location = get_ip_location(ip)
    
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO access_logs (action_type, ip_address, location, device, browser, info_id)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', (action_type, ip, location, device, browser, info_id))
    conn.commit()
    conn.close()

# API路由

@app.route('/api/infos', methods=['GET'])
def get_infos():
    """获取所有信息列表"""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM infos ORDER BY created_at DESC')
    infos = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return jsonify(infos)

@app.route('/api/infos', methods=['POST'])
def create_info():
    """创建新信息"""
    data = request.json
    title = data.get('title', '').strip()
    content = data.get('content', '').strip()
    info_type = data.get('type', 'photo')
    drive_link = data.get('drive_link', '').strip()
    
    if not title:
        return jsonify({'error': '标题不能为空'}), 400
    
    if info_type not in ['photo', 'file', 'video']:
        return jsonify({'error': '无效的信息类型'}), 400
    
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO infos (title, content, type, drive_link)
        VALUES (?, ?, ?, ?)
    ''', (title, content, info_type, drive_link))
    info_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    # 记录发布日志
    log_access('publish', info_id)
    
    return jsonify({'id': info_id, 'message': '创建成功'}), 201

@app.route('/api/infos/<int:info_id>', methods=['GET'])
def get_info(info_id):
    """获取信息详情"""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM infos WHERE id = ?', (info_id,))
    info = cursor.fetchone()
    conn.close()
    
    if not info:
        return jsonify({'error': '信息不存在'}), 404
    
    # 记录查看日志
    log_access('view', info_id)
    
    return jsonify(dict(info))

def check_admin_auth():
    """检查管理员是否已登录"""
    return session.get('admin_logged_in', False)

def require_admin_auth(f):
    """管理员API装饰器，要求登录"""
    @wraps(f)
    def wrapper(*args, **kwargs):
        if not check_admin_auth():
            return jsonify({'error': '需要管理员权限，请先登录'}), 401
        return f(*args, **kwargs)
    return wrapper

@app.route('/api/infos/<int:info_id>', methods=['DELETE'])
@require_admin_auth
def delete_info(info_id):
    """删除信息（仅管理员）"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # 检查信息是否存在
    cursor.execute('SELECT * FROM infos WHERE id = ?', (info_id,))
    info = cursor.fetchone()
    
    if not info:
        conn.close()
        return jsonify({'error': '信息不存在'}), 404
    
    # 删除信息
    cursor.execute('DELETE FROM infos WHERE id = ?', (info_id,))
    
    # 删除相关的访问记录
    cursor.execute('DELETE FROM access_logs WHERE info_id = ?', (info_id,))
    
    conn.commit()
    conn.close()
    
    # 记录删除日志
    log_access('delete', info_id)
    
    return jsonify({'message': '删除成功'}), 200

@app.route('/api/admin/login', methods=['POST'])
def admin_login():
    """管理员登录"""
    data = request.json
    password = data.get('password', '').strip()
    
    if not password:
        return jsonify({'error': '密码不能为空'}), 400
    
    # 固定密码验证
    fixed_password = 'Wanghanduo200910'
    if password == fixed_password:
        session['admin_logged_in'] = True
        return jsonify({'message': '登录成功'}), 200
    else:
        return jsonify({'error': '密码错误'}), 401

@app.route('/api/admin/logout', methods=['POST'])
def admin_logout():
    """管理员登出"""
    session.pop('admin_logged_in', None)
    return jsonify({'message': '已登出'}), 200

@app.route('/api/admin/check-auth', methods=['GET'])
def check_auth():
    """检查登录状态"""
    return jsonify({'authenticated': check_admin_auth()}), 200

@app.route('/api/admin/set-password', methods=['POST'])
def set_password():
    """设置管理员密码（已禁用，密码固定）"""
    return jsonify({'error': '密码已固定，无法修改'}), 403

@app.route('/api/admin/stats', methods=['GET'])
@require_admin_auth
def get_stats():
    """获取统计信息"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # 总信息数
    cursor.execute('SELECT COUNT(*) FROM infos')
    total_infos = cursor.fetchone()[0]
    
    # 发布者数量（去重IP）
    cursor.execute('SELECT COUNT(DISTINCT ip_address) FROM access_logs WHERE action_type = "publish"')
    total_publishers = cursor.fetchone()[0]
    
    # 总访问次数
    cursor.execute('SELECT COUNT(*) FROM access_logs')
    total_views = cursor.fetchone()[0]
    
    conn.close()
    
    return jsonify({
        'total_infos': total_infos,
        'total_publishers': total_publishers,
        'total_views': total_views
    })

@app.route('/api/admin/access-logs', methods=['GET'])
@require_admin_auth
def get_access_logs():
    """获取访问记录"""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute('''
        SELECT * FROM access_logs 
        ORDER BY created_at DESC 
        LIMIT 1000
    ''')
    logs = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return jsonify(logs)

# 前端静态文件路由
@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_frontend(path):
    """提供前端静态文件"""
    static_dir = app.static_folder
    if not static_dir or not os.path.exists(static_dir):
        return jsonify({'error': '前端文件未构建，请先运行 npm run build'}), 404
    
    if path != '' and os.path.exists(os.path.join(static_dir, path)):
        return send_from_directory(static_dir, path)
    else:
        index_path = os.path.join(static_dir, 'index.html')
        if os.path.exists(index_path):
            return send_from_directory(static_dir, 'index.html')
        else:
            return jsonify({'error': '前端文件未找到，请先运行 npm run build'}), 404

if __name__ == '__main__':
    init_db()
    print('数据库初始化完成')
    print('服务器启动在 http://0.0.0.0:5173')
    app.run(host='0.0.0.0', port=5173, debug=False)
