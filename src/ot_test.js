
import { Operation, transform, apply } from './ot.js';

function assert(condition, message) {
    if (!condition) {
        console.error(`❌ FAILED: ${message}`);
        process.exit(1);
    } else {
        console.log(`✅ PASSED: ${message}`);
    }
}

function testTransform() {
    const startDoc = "ABC";

    // Case 1: Insert vs Insert
    // A inserts 'X' at 0 -> "XABC"
    // B inserts 'Y' at 0 -> "YABC"
    // TIE B: A(0,X) vs B(0,Y)
    // Our logic: A wins. A' = A, B' = ins(1,Y)
    // A side: apply(A) -> "XABC". apply(B') -> "XABC" -> "XYABC"
    // B side: apply(B) -> "YABC". apply(A') -> "YABC" -> "X YABC" (wait A' = A = ins(0,X) -> "XYABC")
    // Wait: apply("YABC", ins(0,X)) -> "XYABC"
    // Correct.

    const opA1 = Operation.insert(0, 'X');
    const opB1 = Operation.insert(0, 'Y');

    const [opA1_prime, opB1_prime] = transform(opA1, opB1);

    const docA1 = apply(startDoc, opA1); // XABC
    const finalA1 = apply(docA1, opB1_prime); // opB1_prime should be ins(1, Y) -> XYABC

    const docB1 = apply(startDoc, opB1); // YABC
    const finalB1 = apply(docB1, opA1_prime); // opA1_prime should be ins(0, X) -> XYABC

    assert(finalA1 === finalB1, `Insert/Insert 0: ${finalA1} === ${finalB1}`);
    assert(finalA1 === "XYABC", `Result is XYABC (got ${finalA1})`);

    // Case 2: Insert vs Insert (different pos)
    // A inserts 'X' at 0 -> "XABC"
    // B inserts 'Y' at 3 -> "ABCY"
    // posA(0) < posB(3)
    // opA' = opA (ins 0, X)
    // opB' = ins(3+1, Y) = ins(4, Y)
    // A side: "XABC" + ins(4,Y) -> "XABCY"
    // B side: "ABCY" + ins(0,X) -> "XABCY"

    const opA2 = Operation.insert(0, 'X');
    const opB2 = Operation.insert(3, 'Y');
    const [opA2_prime, opB2_prime] = transform(opA2, opB2);

    const finalA2 = apply(apply(startDoc, opA2), opB2_prime);
    const finalB2 = apply(apply(startDoc, opB2), opA2_prime);

    assert(finalA2 === finalB2, `Insert/Insert diff: ${finalA2} === ${finalB2}`);
    assert(finalA2 === "XABCY", `Result is XABCY`);

    // Case 3: Insert vs Delete
    // A inserts 'X' at 1 -> "AXBC"
    // B deletes at 0 ('A') -> "BC"
    // posA(1) > posB(0)
    // opA' (A after B) = ins(1-1, X) = ins(0, X). B deleted before A, so A shifts left.
    // opB' (B after A) = del(0). Unchanged? No. B deletes at 0. A inserted at 1. B's target is 0. 0 < 1. 
    // Wait. A inserted at 1. Original doc 0 is A, 1 is B. A inserts X before B.
    // B deletes 0 (A).
    // A side: apply(A) -> AXBC. apply(B') -> B' deletes A? B wants to delete char at original 0. In new doc, 0 is still A.
    // So B' = del(0).
    // AXBC -> del(0) -> XBC.
    // B side: apply(B) -> BC. apply(A') -> A' is ins(0, X). -> XBC.
    // Works.

    const opA3 = Operation.insert(1, 'X');
    const opB3 = Operation.delete(0);
    const [opA3_prime, opB3_prime] = transform(opA3, opB3);

    const finalA3 = apply(apply(startDoc, opA3), opB3_prime);
    const finalB3 = apply(apply(startDoc, opB3), opA3_prime);

    assert(finalA3 === finalB3, `Insert/Delete: ${finalA3} === ${finalB3}`);
    assert(finalA3 === "XBC", `Result is XBC`);

    // Case 4: Delete vs Delete (same pos)
    // A deletes 1 ('B') -> AC
    // B deletes 1 ('B') -> AC
    // transform(del(1), del(1)) -> [null, null]
    // A side: AC apply(null) -> AC
    // B side: AC apply(null) -> AC

    const opA4 = Operation.delete(1);
    const opB4 = Operation.delete(1);
    const [opA4_prime, opB4_prime] = transform(opA4, opB4);

    const finalA4 = apply(apply(startDoc, opA4), opB4_prime);
    const finalB4 = apply(apply(startDoc, opB4), opA4_prime);

    assert(finalA4 === finalB4, `Delete/Delete same: ${finalA4} === ${finalB4}`);
    assert(finalA4 === "AC", `Result is AC`);
}

testTransform();

