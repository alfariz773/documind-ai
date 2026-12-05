
import time

from app.services.rag import generate_answer


DOCUMENT_ID = "cec43de4-dd87-48eb-b8ca-1f0a841acc7e"

FALLBACK = "The information is not available in the document."


test_cases = [
    {
        "question": "Who is the project director?",
        "expected_pages": [1],
        "expected_text": "Maya Chen"
    },
    {
        "question": "How many members are in the engineering team?",
        "expected_pages": [2],
        "expected_text": "14"
    },
    {
        "question": "What is the project budget?",
        "expected_pages": [3],
        "expected_text": "480,000"
    },
    {
        "question": "How much water can SunDrop One produce daily?",
        "expected_pages": [4],
        "expected_text": "120"
    },
    {
        "question": "Where is the first field trial?",
        "expected_pages": [5],
        "expected_text": "Kisumu"
    },
    {
        "question": "How often should filters be replaced?",
        "expected_pages": [6],
        "expected_text": "90 days"
    },
    {
        "question": "What is the closing code?",
        "expected_pages": [7],
        "expected_text": "ORBIT-91"
    },
    {
        "question": "What is Maya Chen's favourite food?",
        "expected_pages": [],
        "expected_text": FALLBACK
    },
    {
        "question": "What is the capital of France?",
        "expected_pages": [],
        "expected_text": FALLBACK
    }
]


answer_passed = 0
citation_passed = 0
total_time = 0


for index, test in enumerate(test_cases, start=1):

    print("\n" + "=" * 60)
    print(f"TEST {index}/{len(test_cases)}")
    print("Question:", test["question"])

    start = time.perf_counter()

    try:

        result = generate_answer(
            question=test["question"],
            document_id=DOCUMENT_ID
        )

        answer = result["answer"]

        actual_pages = sorted({
            source["page"]
            for source in result["sources"]
        })

        expected_pages = sorted(
            test["expected_pages"]
        )

        if not expected_pages:
            answer_correct = (
                answer.strip().lower()
                == FALLBACK.lower()
            )
        else:
            answer_correct = (
                test["expected_text"].lower()
                in answer.lower()
            )

        citation_correct = (
            actual_pages == expected_pages
        )

        if answer_correct:
            answer_passed += 1

        if citation_correct:
            citation_passed += 1

        print("Answer:", answer)
        print("Expected pages:", expected_pages)
        print("Actual pages:", actual_pages)

        print(
            "Answer test:",
            "PASS" if answer_correct else "FAIL"
        )

        print(
            "Citation test:",
            "PASS" if citation_correct else "FAIL"
        )

    except Exception as error:

        print("TEST ERROR:", error)

    elapsed = time.perf_counter() - start

    total_time += elapsed

    print(
        "Response time:",
        round(elapsed, 2),
        "seconds"
    )


total_tests = len(test_cases)

print("\n" + "=" * 60)
print("FINAL EVALUATION RESULTS")
print("=" * 60)

print(
    f"Answer tests: {answer_passed}/{total_tests}"
)

print(
    f"Citation tests: {citation_passed}/{total_tests}"
)

print(
    "Answer pass rate:",
    round(answer_passed / total_tests * 100, 2),
    "%"
)

print(
    "Citation pass rate:",
    round(citation_passed / total_tests * 100, 2),
    "%"
)

print(
    "Average response time:",
    round(total_time / total_tests, 2),
    "seconds"
)
