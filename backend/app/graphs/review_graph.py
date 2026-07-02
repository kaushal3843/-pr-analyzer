from langgraph.graph import StateGraph, START, END
from app.graphs.state import ReviewState
from app.graphs.nodes import (
    build_context_node,
    security_analysis_node,
    bug_analysis_node,
    testing_analysis_node,
    summary_node,
    risk_score_node,
    save_analysis_node
)

# Define the StateGraph workflow
workflow = StateGraph(ReviewState)

# Register the nodes
workflow.add_node("build_context", build_context_node)
workflow.add_node("security_analysis", security_analysis_node)
workflow.add_node("bug_analysis", bug_analysis_node)
workflow.add_node("testing_analysis", testing_analysis_node)
workflow.add_node("summary", summary_node)
workflow.add_node("risk_score", risk_score_node)
workflow.add_node("save_analysis", save_analysis_node)

# Build sequential edges
workflow.add_edge(START, "build_context")
workflow.add_edge("build_context", "security_analysis")
workflow.add_edge("security_analysis", "bug_analysis")
workflow.add_edge("bug_analysis", "testing_analysis")
workflow.add_edge("testing_analysis", "summary")
workflow.add_edge("summary", "risk_score")
workflow.add_edge("risk_score", "save_analysis")
workflow.add_edge("save_analysis", END)

# Compile the workflow
review_graph = workflow.compile()
