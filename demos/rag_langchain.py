"""Локальный поиск по тестовым регламентам через LangChain."""

import hashlib
import json
import re
import sys
from pathlib import Path

from langchain_core.documents import Document
from langchain_core.embeddings import Embeddings
from langchain_core.vectorstores import InMemoryVectorStore

STOP = {"как", "что", "кто", "для", "при", "если", "это", "или", "где", "после", "когда", "нужно"}
SUFFIX = r"(?:иями|ами|ями|ому|ыми|ими|ого|ему|ения|ению|ание|ях|ах|ов|ей|ую|ые|ой|ая|ия|ам|ям|ом|е|а|и|ы|у)$"

class LocalEmbeddings(Embeddings):
    """Словарный baseline в фиксированном векторном пространстве."""

    def embed_query(self, text: str) -> list[float]:
        vector = [0.0] * 1024
        for word in re.findall(r"[^\W_]{3,}", text.casefold().replace("ё", "е")):
            if word in STOP:
                continue
            root = re.sub(SUFFIX, "", word)
            token = root if len(root) >= 3 else word
            digest = hashlib.blake2b(token.encode(), digest_size=4).digest()
            index = int.from_bytes(digest, "big") % len(vector)
            vector[index] += 1
        return vector

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        return [self.embed_query(text) for text in texts]


def main() -> None:
    knowledge_file = Path(__file__).with_name("knowledge.json")
    records = json.loads(knowledge_file.read_text(encoding="utf-8"))
    documents = [
        Document(id=row["id"], page_content=f'{row["title"]}\n{row["text"]}', metadata={"source": row["id"]})
        for row in records
    ]
    store = InMemoryVectorStore(embedding=LocalEmbeddings())
    store.add_documents(documents)
    default = "Что делать при браке упаковки?"
    question = " ".join(sys.argv[1:]) if len(sys.argv) > 1 else default
    matches = [
        (doc.metadata["source"], doc.page_content)
        for doc, score in store.similarity_search_with_score(question, k=3)
        if score >= 0.095
    ]
    if not matches:
        print("В базе нет ответа.")
        return
    for source, body in matches:
        print(f"[{source}] {body}\n")


if __name__ == "__main__":
    main()
