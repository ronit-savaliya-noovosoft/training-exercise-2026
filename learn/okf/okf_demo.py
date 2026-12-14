import re

OKF_FILES = {
    "policy-sick-leave": """---
category: hr-policies
role: full-time
---
# Sick Leave Policy
Full-time employees receive 10 paid sick days per year.
- If absent for more than 2 consecutive days, you must follow [[policy-medical-certificate]].
- For mild illness while able to work, check [[policy-remote-work]].
""",
    "policy-medical-certificate": """---
category: hr-policies
role: full-time
---
# Medical Certificate Requirement
Absences exceeding 2 consecutive days require a doctor's note uploaded to the HR portal within 48 hours of returning to work.
""",
    "policy-remote-work": """---
category: hr-policies
role: full-time
---
# Remote Work Policy
Employees may work from home up to 2 days per week with manager approval.
""",
    "contractor-leave": """---
category: hr-policies
role: contractor
---
# Contractor Time Off
Contractors do not receive paid sick leave and must notify their agency before taking unpaid time off.
"""
}


def parse_okf_doc(doc_id, raw_text):
    parts = raw_text.strip().split("---", 2)
    meta = {}
    for line in parts[1].strip().splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip()

    body = parts[2].strip()
    links = re.findall(r"\[\[(.*?)\]\]", body)
    return {"id": doc_id, "meta": meta, "body": body, "links": links}


def extract_relevant_sections(context_docs, query, top_k=2):
    query_words = set(re.findall(r"\w+", query.lower()))
    sections = []

    for doc in context_docs:
        for sec in re.split(r"\n(?=## )", doc["body"]):
            score = len(query_words & set(re.findall(r"\w+", sec.lower())))
            sections.append((score, doc["id"], sec.strip()))

    sections.sort(key=lambda x: x[0], reverse=True)
    return "\n\n---\n\n".join(f"[{doc_id}]\n{text}" for _, doc_id, text in sections[:top_k])


def okf_retrieve(query, user_role):
    docs = {doc_id: parse_okf_doc(doc_id, text) for doc_id, text in OKF_FILES.items()}

    filtered_docs = [d for d in docs.values() if d["meta"].get("role") == user_role]
    print(f"[Step 1 - Metadata Filter] Kept {len(filtered_docs)} docs for role='{user_role}'")

    # Concept Match (simple keyword score; replace with embeddings in production)
    query_words = set(re.findall(r"\w+", query.lower()))
    best_doc = max(
        filtered_docs,
        key=lambda d: len(query_words & set(re.findall(r"\w+", d["body"].lower())))
    )
    print(f"[Step 2 - Primary Match] Found '{best_doc['id']}'")

    context_docs = [best_doc]
    for linked_id in best_doc["links"]:
        if linked_id in docs and docs[linked_id]["meta"].get("role") == user_role:
            context_docs.append(docs[linked_id])
            print(f"[Step 3 - Link Expansion] Pulled connected doc '{linked_id}'")

    final_context = "\n\n---\n\n".join(d["body"] for d in context_docs)
    return final_context


if __name__ == "__main__":
    question = "I have been sick for 3 days, what do I need to do?"
    print(f"User Question: {question}\n")

    llm_prompt_context = okf_retrieve(query=question, user_role="full-time")

    print("\n=== Final Context Sent to LLM ===")
    print(llm_prompt_context)
