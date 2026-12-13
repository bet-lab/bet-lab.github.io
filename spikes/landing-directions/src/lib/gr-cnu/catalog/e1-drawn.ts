// Elements of the gr-cnu study `e1-drawn` (round 5, E1): the whole public site as one set — the landing
// and every page of the menu (그린리모델링이란? · 교육과정 · 소식 · 활동 · 지원 안내 · 로그인 and the students'
// portal). The board shows the landing, which is M1 v3's walk word for word: the same film, scenes and
// positions as `drawn-v2`, its words the v3 script (each place: the problem in two lines, then how it
// changes in two), and its header, about, news and foot linked to the real pages.
// Positions were read from the dev build (1440×900 and 390×844) on 2026-12-13. The walk is pinned for
// the same 24.55 screens at both sizes; below it the phone stacks the about strip and the news, and
// those elements carry their phone positions.
import type { BoardElement } from '../../board/types.js';

export const elements: BoardElement[] = [
	{
		study: 'e1-drawn',
		n: 1,
		title: '창에 붙인 트레이싱지',
		what: '새벽 남색 하늘의 설계실 창에 빈 트레이싱지 한 장이 테이프로 붙어 있고, 책상 위 주황 스탠드가 켜져 있다. 종이 위로 창밖 건물에 맞춘 연필선 다섯 묶음이 차례로 그어지고, 왼쪽 벽에 여는 제목이 선다.',
		role: 'hero',
		device: ['photo', 'lines', 'type'],
		topic: 'general',
		at: 0.3,
		span: [0, 1.5]
	},
	{
		study: 'e1-drawn',
		n: 2,
		title: '종이를 지나 창밖으로',
		what: '창이 커지며 트레이싱지가 화면을 채우고, 선이 그대로 따라온다. 종이와 유리가 걷히면 같은 자리의 맑은 창밖이 서고, 카메라가 동네 위를 날아 첫 건물 앞까지 간다.',
		role: 'transition',
		device: ['photo', 'video', 'lines'],
		topic: 'general',
		at: 1.8,
		span: [0.7, 3.3]
	},
	{
		study: 'e1-drawn',
		n: 3,
		title: '빌딩피직스 — 다세대 주택',
		what: '타일 벽의 다세대 앞에 멈춰 창과 발코니 모서리의 얼룩을 짚는 문제 두 줄이 선다. 사진 위에 종이가 놓이고 단열 켜와 깊어진 창이 연필로 그어지며 바뀌는 모습 두 줄이 나온 뒤, 종이가 걷히면 외단열과 새 창의 같은 집이 선다.',
		role: 'figure',
		device: ['photo', 'lines', 'type'],
		topic: 'problem',
		at: 4.65,
		span: [3.3, 5.3]
	},
	{
		study: 'e1-drawn',
		n: 4,
		title: '건물 사이를 걷는 걸음',
		what: '고친 집에서 골목을 따라 옆 건물로 가 문과 계단을 올라 열람실에 닿는다. 다섯 건물 사이를 끊김 없이 잇는 걸음은 모두 같은 방식이다.',
		role: 'transition',
		device: ['video'],
		topic: 'general',
		at: 5.95,
		span: [5.3, 6.6]
	},
	{
		study: 'e1-drawn',
		n: 5,
		title: '건축 열환경 — 작은도서관 열람실',
		what: '낮은 겨울 볕이 커튼 사이로 책상에 눈부시게 드는 열람실. 종이 위에 볕의 각도와 바깥 루버, 창가 자리가 그어지고, 종이가 걷히면 세로 루버와 창가의 앉음 자리가 선다.',
		role: 'figure',
		device: ['photo', 'lines', 'type'],
		topic: 'problem',
		at: 7.95,
		span: [6.6, 8.6]
	},
	{
		study: 'e1-drawn',
		n: 6,
		title: '건축설비 — 보건소 뒷면',
		what: '실외기와 배관이 덮은 보건소 뒷벽. 종이 위에 환기의 길과 한데 모은 설비가 그어지고, 종이가 걷히면 창 옆 한 쌍의 환기 그릴과 바닥 가림막 뒤로 모은 설비가 선다.',
		role: 'figure',
		device: ['photo', 'lines', 'type'],
		topic: 'problem',
		at: 11.25,
		span: [9.9, 11.9]
	},
	{
		study: 'e1-drawn',
		n: 7,
		title: '재생에너지 시스템 — 경로당 옥상',
		what: '방수층이 벗겨진 빈 옥상과 파란 물탱크. 종이 위에 해의 길과 패널의 기울기, 녹화 자리가 그어지고, 종이가 걷히면 태양광 패널을 인 그늘막과 옥상 정원이 선다.',
		role: 'figure',
		device: ['photo', 'lines', 'type'],
		topic: 'problem',
		at: 14.35,
		span: [13.0, 15.0]
	},
	{
		study: 'e1-drawn',
		n: 8,
		title: '도시환경 — 은행나무 골목',
		what: '가스 보일러 연통과 실외기를 단 벽돌집이 선 골목. 「발밑의 땅속은 겨울에도 따뜻한데」를 말하는 제목 아래, 종이 위에 땅속 열 우물 셋과 그 고리, 히트펌프로 이어지는 관, 골목을 건너 집으로 가는 열, 외단열과 깊은 창이 그어지고, 종이가 걷히면 단열로 감싼 집들과 히트펌프의 나무 살 벽, 포장의 열 우물 덮개, 나무 아래 둘러앉는 벤치가 선다.',
		role: 'figure',
		device: ['photo', 'lines', 'type'],
		topic: 'problem',
		at: 17.65,
		span: [16.3, 18.3]
	},
	{
		study: 'e1-drawn',
		n: 9,
		title: '해 질 녘 동네가 고쳐진 동네로',
		what: '은행나무 우듬지를 지나 높이 올라 물러나면 처음 창밖과 같은 구도의 해 질 녘 동네가 선다. 그 위에 여는 장면의 연필선이 밝은 회색으로 다시 그어지고, 화면이 왼쪽에서 오른쪽으로 부드럽게 쓸리며 같은 동네가 고친 뒤의 모습으로 바뀐다.',
		role: 'transition',
		device: ['photo', 'video', 'lines'],
		topic: 'general',
		at: 20.6,
		span: [19.6, 21.05]
	},
	{
		study: 'e1-drawn',
		n: 10,
		title: '같은 동네의 다음 모습',
		what: '같은 자리 · 같은 빛의 고친 뒤 동네. 벽돌이 드러났던 집까지 언덕의 집들이 밝은 외단열 마감 · 새 창 · 금속 지붕으로 바뀐 가운데, 여러 지붕의 태양광과 오른쪽 옥상의 태양광 그늘막 · 작은 정원, 포장과 화단 · 어린나무가 들어선 계단길이 보이고, 왼쪽 위에 「하나씩 고쳐 간 자리가 / 동네의 밝은 내일이 됩니다」 두 줄과 무엇이 바뀌었는지의 두 줄이 선다.',
		role: 'figure',
		device: ['photo', 'type'],
		topic: 'general',
		at: 21.6,
		span: [21.05, 22.05]
	},
	{
		study: 'e1-drawn',
		n: 11,
		title: '종이 위의 모토',
		what: '같은 창의 트레이싱지가 다시 앞에 서고, 창 전체로 물러나면 해 질 녘 설계실이다. 종이 너머로 고쳐진 동네의 창마다 불이 켜졌고, 종이 위에 이 내일을 함께 지을 사람을 기른다는 한 줄과 모토 세 줄, 워드마크와 소속 줄이 놓인다.',
		role: 'closing',
		device: ['photo', 'lines', 'type'],
		topic: 'general',
		at: 24.1,
		span: [22.05, 24.55]
	},
	{
		study: 'e1-drawn',
		n: 12,
		title: '사업단 소개와 다섯 건물',
		what: '같은 남색 바탕에 짧은 소개 한 문단과 교육과정 쪽으로 가는 문 하나. 그 아래 걸음이 멈췄던 다섯 건물이 작은 세로 사진으로 나란하고, 하나를 누르면 그 장면으로 돌아간다. 휴대폰에서는 사진 띠가 옆으로 넘어간다.',
		role: 'section',
		device: ['photo', 'layout'],
		topic: 'course',
		at: 25.55,
		span: [24.55, 26.53],
		phoneAt: 25.55,
		phoneSpan: [24.55, 26.44]
	},
	{
		study: 'e1-drawn',
		n: 13,
		title: '종이색 바탕의 소식',
		what: '바탕이 트레이싱지의 종이색으로 바뀌고, 왼쪽에 사진 있는 이야기 두 편, 오른쪽에 공지 세 건이 갈래 · 제목 · 날짜의 줄로 놓인다. 이야기와 공지마다 제 쪽이 있고, 아래의 「전체 보기」가 뉴스 · 공지 목록으로 간다.',
		role: 'list',
		device: ['photo', 'layout'],
		topic: 'notice',
		at: 26.53,
		span: [26.53, 26.95],
		phoneAt: 26.44,
		phoneSpan: [26.44, 27.34]
	},
	{
		study: 'e1-drawn',
		n: 14,
		title: '사이트맵 발치',
		what: '종이 바탕 위 가는 줄 아래에 사업단 이름 · 소속 · 주소와 알아보기 · 소식 · 지원 · 사업단 네 갈래의 사이트맵이 놓이고, 모든 칸이 실제 쪽으로 간다.',
		role: 'nav',
		device: ['layout'],
		topic: 'general',
		at: 26.95,
		span: [26.92, 26.95],
		phoneAt: 27.34,
		phoneSpan: [27.26, 27.34]
	}
];
