import asyncio
from mcp import Server
from mcp.types import CallToolResult, Tool
from typing import Dict, Any, List
from mcp.shared import Synchronized
from .todo_mcp_service import todo_service


# Create MCP server
server = Server("todo-mcp-server")


@server.tools.register
def add_task(user_id: str, title: str, description: str = None) -> Dict[str, Any]:
    """
    Create a new task
    """
    # Since the underlying method is async, we need to run it in an event loop
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    result = loop.run_until_complete(todo_service.add_task(user_id, title, description))
    loop.close()
    return result


@server.tools.register
def list_tasks(user_id: str, status: str = "all") -> List[Dict[str, Any]]:
    """
    Retrieve tasks from the list
    """
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    result = loop.run_until_complete(todo_service.list_tasks(user_id, status))
    loop.close()
    return result


@server.tools.register
def complete_task(user_id: str, task_id: int) -> Dict[str, Any]:
    """
    Mark a task as complete
    """
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    result = loop.run_until_complete(todo_service.complete_task(user_id, task_id))
    loop.close()
    return result


@server.tools.register
def delete_task(user_id: str, task_id: int) -> Dict[str, Any]:
    """
    Remove a task from the list
    """
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    result = loop.run_until_complete(todo_service.delete_task(user_id, task_id))
    loop.close()
    return result


@server.tools.register
def update_task(user_id: str, task_id: int, title: str = None, description: str = None) -> Dict[str, Any]:
    """
    Modify task title or description
    """
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    result = loop.run_until_complete(todo_service.update_task(user_id, task_id, title, description))
    loop.close()
    return result


# Run the server
async def run_mcp_server():
    async with server.serve_over_stdio():
        await asyncio.Future()  # Run forever