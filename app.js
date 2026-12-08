
// ==================================
// 1. 데이터 불러오기
// ==================================

let lectures = JSON.parse(
  localStorage.getItem("review-lectures") || "[]"
);

// 데이터를 저장하는 함수
function saveData() {
  localStorage.setItem(
    "review-lectures",
    JSON.stringify(lectures)
  );
}

// ==================================
// 2. 강의록 추가하기
// ==================================

const form = document.getElementById("lecture-form");

form.addEventListener("submit", function(event) {
  event.preventDefault();

  const subject = document
    .getElementById("subject-input")
    .value.trim();

  const name = document
    .getElementById("lecture-input")
    .value.trim();
const credits = Number(
  document.getElementById("credit-input").value
);
  if (!subject || !name || credits < 1) return;

  // 같은 과목의 기존 강의록에도 학점 적용
lectures.forEach(item => {
  if (item.subject === subject) {
    item.credits = credits;
  }
});

const newLecture = {
  id: Date.now(),
  subject: subject,
  name: name,
  credits: credits,
  count: 0
};

  lectures.push(newLecture);

  saveData();
  renderLectures();

  form.reset();
});

// ==================================
// 3. 회독 표시 만들기
// ==================================

function createReviewMark(count) {
  const svg = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "svg"
  );

  svg.setAttribute("viewBox", "0 0 40 40");
  svg.setAttribute("width", "36");
  svg.setAttribute("height", "36");

  // 다섯 개의 획
  const strokes = [
    [8, 5, 8, 35],
    [32, 5, 32, 35],
    [5, 13, 35, 13],
    [5, 27, 35, 27],
    [8, 35, 32, 5]
  ];

  strokes.forEach((points, index) => {
    if (index >= count) return;

    const line = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "line"
    );

    line.setAttribute("x1", points[0]);
    line.setAttribute("y1", points[1]);
    line.setAttribute("x2", points[2]);
    line.setAttribute("y2", points[3]);

    line.setAttribute("stroke", "#294568");
    line.setAttribute("stroke-width", "2.5");
    line.setAttribute("stroke-linecap", "round");

    svg.appendChild(line);
  });

  return svg;
}

// ==================================
// 4. 회독 횟수 증가
// ==================================

function increaseReview(id) {
  const lecture = lectures.find(
    item => item.id === id
  );

  if (!lecture || lecture.count >= 5) return;

  lecture.count++;

  saveData();
  renderLectures();
}

// ==================================
// 5. 회독 횟수 되돌리기
// ==================================

function decreaseReview(id) {
  const lecture = lectures.find(
    item => item.id === id
  );

  if (!lecture || lecture.count <= 0) return;

  lecture.count--;

  saveData();
  renderLectures();
}

// ==================================
// 6. 강의록 삭제
// ==================================

function deleteLecture(id) {
  lectures = lectures.filter(
    item => item.id !== id
  );

  saveData();
  renderLectures();
}

// ==================================
// 7. 화면에 강의록 표시
// ==================================

function renderLectures() {
  const list = document.getElementById("lecture-list");

  list.innerHTML = "";

  // 과목별로 묶기
  const subjects = [...new Set(
  lectures.map(item => item.subject)
)].sort((a, b) => {

  const creditA = Math.max(
    ...lectures
      .filter(item => item.subject === a)
      .map(item => Number(item.credits) || 0)
  );

  const creditB = Math.max(
    ...lectures
      .filter(item => item.subject === b)
      .map(item => Number(item.credits) || 0)
  );

  return creditB - creditA;
});
  subjects.forEach(subject => {

    const group = document.createElement("div");
    group.className = "subject-group";

    const title = document.createElement("h3");
title.className = "subject-title";

const credit = Number(
  lectures.find(item => item.subject === subject)?.credits || 0
);

title.textContent = `${subject}  ·  ${credit}학점`;
    group.appendChild(title);

    const subjectLectures = lectures.filter(
      item => item.subject === subject
    );

    subjectLectures.forEach(lecture => {

      const card = document.createElement("div");
      card.className = "lecture-card";

      // 강의록 이름
      const name = document.createElement("div");
      name.className = "lecture-name";
      name.textContent = lecture.name;

      // 회독 표시
      const progress = document.createElement("div");
      progress.className = "lecture-progress";

      progress.appendChild(
        createReviewMark(lecture.count)
      );

      // 회독 횟수
      const count = document.createElement("span");
      count.className = "review-count";
      count.textContent = `${lecture.count} / 5`;

      progress.appendChild(count);

      // 버튼 영역
      const actions = document.createElement("div");
      actions.className = "lecture-actions";

      const addButton = document.createElement("button");
      addButton.textContent = "+1 회독";
      addButton.disabled = lecture.count >= 5;

      addButton.addEventListener("click", () => {
        increaseReview(lecture.id);
      });

      const undoButton = document.createElement("button");
      undoButton.textContent = "취소";

      undoButton.addEventListener("click", () => {
        decreaseReview(lecture.id);
      });

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "삭제";

      deleteButton.addEventListener("click", () => {
        if (confirm("이 강의록을 삭제할까요?")) {
          deleteLecture(lecture.id);
        }
      });

      actions.append(addButton, undoButton, deleteButton);

      card.append(name, progress, actions);

      group.appendChild(card);
    });

    list.appendChild(group);
  });
}

// ==================================
// 8. 처음 실행할 때 저장된 데이터 표시
// ==================================

renderLectures();
