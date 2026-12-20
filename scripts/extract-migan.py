"""Optional rebuild from the source in migan-NOTICE.txt. Use onnx 1.17.0 and protobuf 5.29.5."""
import hashlib
import sys
from pathlib import Path

import onnx

source = Path(sys.argv[1]).read_bytes()
if len(source) != 28079181 or hashlib.sha256(source).hexdigest() != "6f1f3530a1a2324b19752018ce756088b07973cda8d7d890034ace5c8a48c40b":
    raise ValueError("Unexpected MI-GAN v2 source")

model = onnx.load_from_string(source)
start, end = "/Concat_23_output_0", "/model/synthesis/b512/Add_1_output_0"
needed = {end}
nodes = []
for node in reversed(model.graph.node):
    if needed.intersection(node.output) and start not in node.output:
        nodes.append(node)
        needed.update(node.input)

for node in nodes:
    for names in (node.input, node.output):
        for i, name in enumerate(names):
            if name in (start, end):
                names[i] = "x" if name == start else "y"

value = onnx.helper.make_tensor_value_info
model.graph.CopyFrom(onnx.helper.make_graph(
    nodes[::-1], "PAIR MI-GAN 512 fixed",
    [value("x", onnx.TensorProto.FLOAT, [1, 4, 512, 512])],
    [value("y", onnx.TensorProto.FLOAT, [1, 3, 512, 512])],
    [item for item in model.graph.initializer if item.name in needed],
))
onnx.checker.check_model(model, full_check=True)
core = model.SerializeToString()
if len(core) != 28042327 or hashlib.sha256(core).hexdigest() != "a3cb76fc977aa9ce7343a9ebec1abd73745b457f750d4534af594f0401467ea4":
    raise ValueError("Unexpected fixed core")
Path(sys.argv[2]).write_bytes(core)
