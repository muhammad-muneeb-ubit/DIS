from pprint import pprint
from app.services.classification_service import classify_document

# sample_text = """
# INVOICE
# Invoice Number: INV-101
# Customer: ABC Company
# Date: 07 December 2026
# Service: Software Development
# Total Amount: PKR 15,000
# """

sample_text = """
MACHINE LEARNING ENGINEER ROADMAP

Introduction:
This roadmap explains the learning journey for becoming
a Machine Learning Engineer.

Phase 1: Python Programming
Learn Python fundamentals, functions, OOP, file handling,
and important libraries such as NumPy and Pandas.

Phase 2: Mathematics
Study linear algebra, probability, statistics, and calculus.

Phase 3: Machine Learning
Learn supervised learning, unsupervised learning,
regression, classification, decision trees, and model evaluation.

Phase 4: Deep Learning
Understand neural networks, CNNs, RNNs, and transformers.

Phase 5: Practical Projects
Build real-world projects, deploy models, and create a portfolio.

Conclusion:
Consistent practice and practical implementation are important
for becoming a successful Machine Learning Engineer.
"""

try:
    result = classify_document(sample_text)

    print("Gemini processing successful!")
    pprint(result)

except Exception as error:
    print("Gemini processing failed!")
    print(type(error).__name__, error)