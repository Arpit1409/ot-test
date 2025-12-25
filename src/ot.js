
class Operation {
    constructor(type, position, value = null) {
        this.type = type; // 'insert' | 'delete'
        this.position = position;
        this.value = value; // character(s) for insert
    }

    static insert(pos, char) {
        return new Operation('insert', pos, char);
    }

    static delete(pos) {
        return new Operation('delete', pos);
    }
}

/**
 * Transforms opA against opB.
 * Returns [opA', opB']
 */
function transform(opA, opB) {
    if (opA.type === 'insert' && opB.type === 'insert') {
        if (opA.position < opB.position) {
            return [opA, Operation.insert(opB.position + 1, opB.value)];
        } else if (opA.position > opB.position) {
            return [Operation.insert(opA.position + 1, opA.value), opB];
        } else {
            // Tie-break: A wins (left side), B pushed right
            return [opA, Operation.insert(opB.position + 1, opB.value)];
        }
    }

    if (opA.type === 'insert' && opB.type === 'delete') {
        if (opA.position <= opB.position) {
            return [opA, Operation.delete(opB.position + 1)];
        } else {
            return [Operation.insert(opA.position - 1, opA.value), opB];
        }
    }

    if (opA.type === 'delete' && opB.type === 'insert') {
        if (opA.position < opB.position) {
            return [opA, Operation.insert(opB.position - 1, opB.value)];
        } else {
            return [Operation.delete(opA.position + 1), opB];
        }
    }

    if (opA.type === 'delete' && opB.type === 'delete') {
        if (opA.position < opB.position) {
            return [opA, Operation.delete(opB.position - 1)];
        } else if (opA.position > opB.position) {
            return [Operation.delete(opA.position - 1), opB];
        } else {
            // Deleting same char
            return [null, null];
        }
    }

    return [opA, opB];
}

function apply(text, op) {
    if (!op) return text; // No-op
    if (op.type === 'insert') {
        return text.slice(0, op.position) + op.value + text.slice(op.position);
    } else if (op.type === 'delete') {
        return text.slice(0, op.position) + text.slice(op.position + 1);
    }
    return text;
}

// Expose for Browser
if (typeof window !== 'undefined') {
    window.Operation = Operation;
    window.transform = transform;
    window.apply = apply;
}

// Expose for Node.js (Testing)
if (typeof module !== 'undefined' && typeof module.exports !== 'undefined') {
    module.exports = { Operation, transform, apply };
}
