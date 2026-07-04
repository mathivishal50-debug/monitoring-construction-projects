import matplotlib.pyplot as plt
import matplotlib.patches as mpatches

actors = ["Supervisor", "React\nFrontend", "Flask API", "OpenCV\nEngine", "YOLOv8\nDetector", "MySQL"]
x_positions = [0, 2.2, 4.4, 6.6, 8.8, 11.0]

messages = [
    (0, 1, "1. Select & upload image", False),
    (1, 2, "2. POST /images/upload", False),
    (2, 5, "3. INSERT images", False),
    (1, 2, "4. POST /progress/analyze", False),
    (2, 5, "5. Fetch previous image", False),
    (2, 4, "6. detect_elements()", False),
    (4, 2, "detected elements", True),
    (2, 3, "7. compare_images()", False),
    (3, 2, "change %, ssim, diff path", True),
    (2, 5, "8. Check schedule + INSERT progress", False),
    (2, 1, "9. Return progress record", True),
    (1, 0, "10. Show updated % + chart", True),
]

fig, ax = plt.subplots(figsize=(13, 8))

top_y = len(messages) + 1
for x, name in zip(x_positions, actors):
    ax.add_patch(mpatches.FancyBboxPatch((x - 0.55, top_y), 1.1, 0.6,
                                          boxstyle="round,pad=0.05",
                                          facecolor="#111B2E", edgecolor="#4A7FA7"))
    ax.text(x, top_y + 0.3, name, ha="center", va="center", color="white", fontsize=9, fontweight="bold")
    ax.plot([x, x], [top_y, -0.5], color="#7FA8C9", linestyle="--", linewidth=1)

for i, (src, dst, label, dashed) in enumerate(messages):
    y = top_y - 0.8 - i
    x1, x2 = x_positions[src], x_positions[dst]
    style = "->" if not dashed else "->"
    linestyle = "dashed" if dashed else "solid"
    ax.annotate(
        "", xy=(x2, y), xytext=(x1, y),
        arrowprops=dict(arrowstyle="->", color="#D98A0F" if not dashed else "#7FA8C9",
                         linestyle=linestyle, linewidth=1.6),
    )
    mid = (x1 + x2) / 2
    ax.text(mid, y + 0.12, label, ha="center", va="bottom", fontsize=8, color="#111B2E")

ax.set_xlim(-1.5, 12)
ax.set_ylim(-1.5, top_y + 1)
ax.axis("off")
ax.set_title("Sequence Diagram: Image Upload -> AI Progress Analysis", fontsize=13, fontweight="bold", pad=20)

plt.tight_layout()
plt.savefig("png/sequence_diagram.png", dpi=150, facecolor="white")
print("saved")
