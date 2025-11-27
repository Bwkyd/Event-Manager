"""
API测试脚本
使用requests库测试API的各个端点
"""

import requests
import json
from datetime import datetime, timedelta

# 配置
BASE_URL = "http://localhost:8000"


def print_section(title):
    """打印测试章节标题"""
    print("\n" + "=" * 60)
    print(f"  {title}")
    print("=" * 60)


def print_result(name, success, data=None):
    """打印测试结果"""
    status = "✓ 通过" if success else "✗ 失败"
    print(f"\n{status} | {name}")
    if data:
        print(json.dumps(data, indent=2, ensure_ascii=False))


def test_health():
    """测试健康检查"""
    print_section("1. 健康检查")
    
    try:
        # 测试根路径
        response = requests.get(f"{BASE_URL}/")
        print_result("根路径", response.status_code == 200, response.json())
        
        # 测试健康检查
        response = requests.get(f"{BASE_URL}/health")
        print_result("健康检查", response.status_code == 200, response.json())
        
        return True
    except Exception as e:
        print_result("健康检查", False, {"error": str(e)})
        return False


def test_stats():
    """测试统计信息"""
    print_section("2. 统计信息")
    
    try:
        response = requests.get(f"{BASE_URL}/stats")
        if response.status_code == 200:
            stats = response.json()
            print_result("获取统计信息", True, stats)
            return stats
        else:
            print_result("获取统计信息", False, response.json())
            return None
    except Exception as e:
        print_result("获取统计信息", False, {"error": str(e)})
        return None


def test_events_crud():
    """测试事件的CRUD操作"""
    print_section("3. 事件CRUD操作")
    
    created_event_id = None
    
    try:
        # 1. 创建事件
        new_event = {
            "title": "API测试事件",
            "order_number": f"TEST{datetime.now().strftime('%Y%m%d%H%M%S')}",
            "creator": "测试人员",
            "description": "这是一个API测试创建的事件",
            "is_urgent": True,
            "urgent_deadline": (datetime.now() + timedelta(days=1)).isoformat(),
            "status": "pending"
        }
        
        response = requests.post(f"{BASE_URL}/api/events", json=new_event)
        if response.status_code == 201:
            created_event = response.json()
            created_event_id = created_event['id']
            print_result("创建事件", True, created_event)
        else:
            print_result("创建事件", False, response.json())
            return None
        
        # 2. 获取事件列表
        response = requests.get(f"{BASE_URL}/api/events", params={
            "page": 1,
            "page_size": 5
        })
        if response.status_code == 200:
            events = response.json()
            print_result(f"获取事件列表", True, {"count": len(events), "sample": events[0] if events else None})
        else:
            print_result("获取事件列表", False)
        
        # 3. 获取事件详情
        response = requests.get(f"{BASE_URL}/api/events/{created_event_id}")
        if response.status_code == 200:
            event_detail = response.json()
            print_result("获取事件详情", True, event_detail)
        else:
            print_result("获取事件详情", False)
        
        # 4. 更新事件
        update_data = {
            "status": "in_progress",
            "description": "测试更新描述"
        }
        response = requests.put(f"{BASE_URL}/api/events/{created_event_id}", json=update_data)
        if response.status_code == 200:
            updated_event = response.json()
            print_result("更新事件", True, updated_event)
        else:
            print_result("更新事件", False)
        
        return created_event_id
        
    except Exception as e:
        print_result("事件CRUD操作", False, {"error": str(e)})
        return None


def test_search():
    """测试搜索功能"""
    print_section("4. 搜索功能")
    
    try:
        # 搜索事件
        response = requests.get(f"{BASE_URL}/api/events/search", params={
            "keyword": "测试",
            "limit": 5
        })
        if response.status_code == 200:
            results = response.json()
            print_result("搜索事件", True, {"count": len(results), "results": results})
        else:
            print_result("搜索事件", False)
        
        return True
    except Exception as e:
        print_result("搜索功能", False, {"error": str(e)})
        return False


def test_urgent_events():
    """测试紧急事件"""
    print_section("5. 紧急事件")
    
    try:
        response = requests.get(f"{BASE_URL}/api/events/urgent/list")
        if response.status_code == 200:
            urgent_events = response.json()
            print_result("获取紧急事件", True, {"count": len(urgent_events), "events": urgent_events})
        else:
            print_result("获取紧急事件", False)
        
        return True
    except Exception as e:
        print_result("紧急事件", False, {"error": str(e)})
        return False


def test_followups(event_id):
    """测试跟进记录"""
    print_section("6. 跟进记录")
    
    if not event_id:
        print("跳过：需要先创建事件")
        return False
    
    try:
        # 1. 创建跟进记录
        followup_data = {
            "event_id": event_id,
            "follower": "测试跟进人",
            "content": "这是一条API测试的跟进记录"
        }
        response = requests.post(f"{BASE_URL}/api/followups", json=followup_data)
        if response.status_code == 201:
            created_followup = response.json()
            print_result("创建跟进记录", True, created_followup)
            followup_id = created_followup['id']
        else:
            print_result("创建跟进记录", False, response.json())
            return False
        
        # 2. 获取事件的跟进记录
        response = requests.get(f"{BASE_URL}/api/followups/{event_id}")
        if response.status_code == 200:
            followups = response.json()
            print_result("获取跟进记录", True, {"count": len(followups), "followups": followups})
        else:
            print_result("获取跟进记录", False)
        
        # 3. 获取最新跟进记录
        response = requests.get(f"{BASE_URL}/api/followups/latest/list", params={"limit": 5})
        if response.status_code == 200:
            latest = response.json()
            print_result("获取最新跟进", True, {"count": len(latest)})
        else:
            print_result("获取最新跟进", False)
        
        return True
        
    except Exception as e:
        print_result("跟进记录", False, {"error": str(e)})
        return False


def test_backup():
    """测试备份功能"""
    print_section("7. 数据库备份")
    
    try:
        response = requests.post(f"{BASE_URL}/api/backup")
        if response.status_code == 200:
            backup_info = response.json()
            print_result("创建备份", True, backup_info)
        else:
            print_result("创建备份", False, response.json())
        
        return True
    except Exception as e:
        print_result("备份功能", False, {"error": str(e)})
        return False


def test_delete(event_id):
    """测试删除功能"""
    print_section("8. 删除操作（清理测试数据）")
    
    if not event_id:
        print("跳过：没有可删除的事件")
        return False
    
    try:
        # 删除事件
        response = requests.delete(f"{BASE_URL}/api/events/{event_id}")
        if response.status_code == 204:
            print_result("删除事件", True, {"event_id": event_id})
        else:
            print_result("删除事件", False, response.json())
        
        return True
    except Exception as e:
        print_result("删除操作", False, {"error": str(e)})
        return False


def main():
    """主测试函数"""
    print("\n")
    print("╔" + "═" * 58 + "╗")
    print("║" + " API 自动化测试脚本 ".center(58) + "║")
    print("╚" + "═" * 58 + "╝")
    print(f"\n测试目标: {BASE_URL}")
    print("测试时间:", datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
    
    # 检查服务是否运行
    try:
        requests.get(f"{BASE_URL}/health", timeout=2)
    except requests.exceptions.ConnectionError:
        print("\n❌ 错误: API服务未运行")
        print(f"请先启动服务: cd api && python main.py")
        return
    except Exception as e:
        print(f"\n❌ 错误: {str(e)}")
        return
    
    # 运行测试
    event_id = None
    
    # 1. 健康检查
    if not test_health():
        print("\n❌ 健康检查失败，终止测试")
        return
    
    # 2. 统计信息
    test_stats()
    
    # 3. 事件CRUD
    event_id = test_events_crud()
    
    # 4. 搜索功能
    test_search()
    
    # 5. 紧急事件
    test_urgent_events()
    
    # 6. 跟进记录
    test_followups(event_id)
    
    # 7. 备份功能
    test_backup()
    
    # 8. 删除测试数据
    if event_id:
        test_delete(event_id)
    
    # 测试总结
    print_section("测试完成")
    print("\n✅ 所有测试已执行完毕")
    print("请查看上方输出，确认各项功能正常")
    print("\n提示: 查看详细API文档请访问: http://localhost:8000/docs")


if __name__ == "__main__":
    main()

