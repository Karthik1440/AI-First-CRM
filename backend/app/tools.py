from .llm import llm

def log_interaction_tool(text: str):
    prompt = f"""
    Extract structured CRM data from this interaction:
    {text}

    Return:
    HCP Name,
    Summary,
    Concerns,
    Follow-up
    """
    return llm.invoke(prompt).content


def edit_interaction_tool(text: str):
    return llm.invoke(f"Edit interaction: {text}").content


def compliance_validator_tool(text: str):
    prompt = f"""
    Check pharma compliance. Is this safe?
    Text: {text}
    Answer True or False with reason.
    """
    return llm.invoke(prompt).content


def followup_recommendation_tool(text: str):
    return llm.invoke(
        f"Suggest next best action for sales rep: {text}"
    ).content
