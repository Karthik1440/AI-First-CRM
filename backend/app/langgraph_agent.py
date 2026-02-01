from langgraph.graph import StateGraph
from typing import TypedDict
from .tools import (
    log_interaction_tool,
    compliance_validator_tool,
    followup_recommendation_tool
)

class AgentState(TypedDict):
    text: str
    summary: str
    compliant: bool
    follow_up: str


def log_node(state):
    result = log_interaction_tool(state["text"])
    state["summary"] = result
    return state


def compliance_node(state):
    result = compliance_validator_tool(state["text"])
    state["compliant"] = "True" in result
    return state


def followup_node(state):
    state["follow_up"] = followup_recommendation_tool(state["text"])
    return state


graph = StateGraph(AgentState)
graph.add_node("log", log_node)
graph.add_node("compliance", compliance_node)
graph.add_node("followup", followup_node)

graph.set_entry_point("log")
graph.add_edge("log", "compliance")
graph.add_edge("compliance", "followup")

agent_executor = graph.compile()
