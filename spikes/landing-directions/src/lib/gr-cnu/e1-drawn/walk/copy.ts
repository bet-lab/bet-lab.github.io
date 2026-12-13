// Every word of the page. Each building says two things only: what is wrong, and how it becomes a
// building that uses less energy and gives off less carbon — design and engineering are not set
// apart in the words. In those lines a no-break space (\u00a0) holds a two-word term on one line.
// Lines broken by hand carry one array per screen: `d` for a wide screen,
// `p` for a phone; each item is one line, split where the meaning turns. Nothing here states a fact
// about the programme that has no public source — no numbers, no names of courses, people, partners
// or buildings. What was written to fill a place (notices, stories, dates) is listed in
// notes/gr-cnu/drawn-v3.md, and what E1 wrote again in notes/gr-cnu/e1-drawn.md.

/** A line set broken by hand: `d` on a wide screen, `p` on a phone. */
export type Lines = { d: string[]; p: string[] };

/**
 * The page of the site's structure model that stands for a part not yet built. Relative to this
 * page (served at …/gr-cnu/drawn-v3/), so it holds wherever the hub is mounted.
 */
export const page = (path: string) => `../site-structure/index.html#/${path}`;

export const SITE = {
	name: '그린리모델링 인재양성 사업단',
	house: '전남대학교 건축학부',
	motto: '탄소중립 건축의 기술과 공간을 잇는 융합 전문가 양성',
	title: '그린리모델링 인재양성 사업단 — 전남대학교 건축학부',
	description:
		'오래된 건물을 허물지 않고 고쳐 에너지는 덜 쓰고 탄소 배출은 줄이는 일, 그린리모델링을 이끌 사람을 기르는 전남대학교 건축학부 그린리모델링 인재양성 사업단입니다.'
};

export const NAV = [
	{ label: '그린리모델링이란?', href: page('gr') },
	{ label: '교육과정', href: page('curriculum') },
	{ label: '소식', href: page('news/notice') },
	{ label: '활동', href: page('activity') }
];
export const APPLY = { label: '지원 안내', href: page('apply') };
export const LOGIN = '로그인';

/** Where the words stand on a wide screen: in the part of the picture that has room for them. */
export type Spot = 'top-left' | 'bottom-left' | 'right';
/** The ink the words take over the picture: light over a dark place, dark over a bright wall or sky. */
export type Ink = 'light' | 'dark';

export const OPENING = {
	title: { d: ['낡은 동네 위에', '내일의 선을 긋습니다'], p: ['낡은 동네 위에', '내일의 선을 긋습니다'] } as Lines,
	lead: {
		d: ['오래된 건물 다섯 곳을 하나씩 들여다보고', '에너지는 덜 쓰고 탄소 배출은 줄이는', '모습으로 다시 그립니다.'],
		p: ['오래된 건물 다섯 곳을 하나씩 들여다보고', '에너지는 덜 쓰고 탄소 배출은 줄이는', '모습으로 다시 그립니다.']
	} as Lines,
	alt: '새벽 남색 하늘의 설계실 창. 창에 테이프로 붙인 트레이싱지 너머로 언덕 동네가 비치고, 책상 위 주황 스탠드 하나가 켜져 있다.'
};

export type Scene = {
	/** the field and the building, for the strip below the walk */
	field: string;
	building: string;
	title: Lines;
	/** how the building changes, the space and the energy together: two lines broken by hand */
	change: Lines;
	spot: Spot;
	ink: Ink;
	/** what the camera sees before and after, for a reader that does not see the picture */
	alt: string;
	altAfter: string;
};

export const SCENES: Scene[] = [
	{
		field: '빌딩피직스',
		building: '다세대 주택',
		title: { d: ['창과 발코니 모서리에 번진 얼룩,', '열이 새어 나가는 자리입니다'], p: ['창과 발코니 모서리에 번진 얼룩,', '열이 새어 나가는 자리입니다'] },
		change: { d: ['벽 바깥을 단열재로 빈틈없이 감싸고,', '창을 그 안에 깊이 앉혀 새는 열을 막습니다.'], p: ['벽 바깥을 단열재로 빈틈없이 감싸고,', '창을 그 안에 깊이 앉혀 새는 열을 막습니다.'] },
		spot: 'bottom-left',
		ink: 'light',
		alt: '아침 볕이 드는 2층 다세대 주택의 입면. 기와지붕 아래 타일 벽과 흰 난간의 발코니가 있고, 발코니 슬래브 끝과 창 모서리에 거뭇한 얼룩이 번져 있다.',
		altAfter: '같은 집의 고친 뒤. 벽이 외단열로 한 켜 두꺼워져 창이 깊은 벽 안에 앉았고, 짙은 회색 새 창과 깨끗한 슬래브 끝이 드러난다.'
	},
	{
		field: '건축 열환경',
		building: '작은도서관',
		title: { d: ['낮은 겨울 볕은 눈부시고', '창가 자리는 시립니다'], p: ['낮은 겨울 볕은 눈부시고', '창가 자리는 시립니다'] },
		change: { d: ['루버로 볕을 고르게 나누고 새 창으로 찬 기운을 막아,', '창가를 오래 머물고 싶은 자리로 바꿉니다.'], p: ['루버로 볕을 고르게 나누고', '새 창으로 찬 기운을 막아,', '창가를 오래 머물고 싶은 자리로 바꿉니다.'] },
		spot: 'top-left',
		ink: 'dark',
		alt: '작은도서관 2층 열람실. 낮은 볕이 낡은 홑유리 창으로 쏟아져 책상 위가 눈부시고, 창가 책상 밑에 작은 전기난로가 놓여 있다.',
		altAfter: '같은 열람실의 고친 뒤. 창밖에 세로 루버가 서서 볕이 줄무늬로 고르게 들고, 창 아래로 길게 앉음 자리가 놓였다.'
	},
	{
		field: '건축설비',
		building: '보건소',
		title: { d: ['실마다 달린 낡은 에어컨,', '냉매관이 지나는 벽 구멍으로', '여름에도 겨울에도 열이 샙니다'], p: ['실마다 달린 낡은 에어컨,', '냉매관이 지나는 벽 구멍으로', '여름에도 겨울에도 열이 샙니다'] },
		change: { d: ['낡은 에어컨을 걷어 중앙식 히트펌프로 모으고,', '전열교환 환기 장치로 열은 지키며 바깥 공기를 들입니다.'], p: ['낡은 에어컨을 걷어 중앙식 히트펌프로 모으고,', '전열교환 환기 장치로', '열은 지키며 바깥 공기를 들입니다.'] },
		spot: 'right',
		ink: 'dark',
		alt: '3층 보건소 건물의 뒷벽. 층마다 매단 실외기와 엉킨 배관, 그을린 연통이 벽을 덮었고, 한 창은 찬 날에도 열려 있다.',
		altAfter: '같은 뒷벽의 고친 뒤. 실외기와 배관이 모두 걷혔고, 창마다 옆에 작은 환기 그릴 한 쌍이 있다. 바닥에는 히트펌프 실외기 두 대가 나무 가림막 뒤에 모였다.'
	},
	{
		field: '재생에너지 시스템',
		building: '경로당',
		title: { d: ['여름 볕에 달아오른 옥상이', '냉방 에너지를 더 쓰게 만듭니다'], p: ['여름 볕에 달아오른 옥상이', '냉방 에너지를 더 쓰게 만듭니다'] },
		change: { d: ['태양광 지붕을 얹어 전기를 만들고,', '그 그늘 아래에 쉼터와 옥상 정원을 둡니다.'], p: ['태양광 지붕을 얹어 전기를 만들고,', '그 그늘 아래에 쉼터와 옥상 정원을 둡니다.'] },
		spot: 'top-left',
		ink: 'dark',
		alt: '한낮의 경로당 평지붕. 방수 도장이 벗겨지고 물 고인 자국이 남은 빈 옥상에 낡은 파란 물탱크 하나가 서 있다.',
		altAfter: '같은 옥상의 고친 뒤. 가운데에 태양광 패널을 얹은 퍼걸러가 그늘을 드리우고 그 아래 벤치가 놓였다. 둘레는 낮은 풀과 관목의 옥상 정원, 남은 바닥은 흰 차열 도장이다.'
	},
	{
		field: '도시환경',
		building: '골목',
		title: { d: ['발밑의 땅속은 겨울에도 따뜻한데', '이 집은 아직 가스를 태워 겨울을 납니다'], p: ['발밑의 땅속은 겨울에도 따뜻한데', '이 집은 아직 가스를 태워', '겨울을 납니다'] },
		change: { d: ['집마다 벽을 바깥에서 단열로 감싸고,', '땅속 열을 골목이 함께 끌어 써 연통을 걷어 냅니다.'], p: ['집마다 벽을 바깥에서 단열로 감싸고,', '땅속 열을 골목이 함께 끌어 써', '연통을 걷어 냅니다.'] },
		spot: 'top-left',
		ink: 'light',
		alt: '오후 볕이 드는 언덕 골목과 커다란 은행나무. 오른쪽 벽돌집들의 벽에 금속 연통과 창 실외기, 녹슨 가스관이 붙어 있고, 갈라진 시멘트 바닥 앞에 스쿠터 두 대가 서 있다.',
		altAfter: '같은 골목의 고친 뒤. 오른쪽 집들은 밝은 외단열 마감과 깊은 새 창으로 바뀌었고 연통과 실외기가 사라졌다. 왼쪽에는 골목이 함께 쓰는 히트펌프를 담은 나무 살 벽이 서고, 새 포장 위에 땅속 열 우물의 둥근 덮개 세 개가 줄지어 있다. 지붕마다 태양광 패널이 얹혔고, 은행나무 둘레에 둥근 벤치가 놓였다.'
	}
];

/**
 * The neighbourhood once the work is done, seen whole from where the walk first saw it: every line
 * names a change the picture shows.
 */
export const AFTER = {
	title: { d: ['하나씩 고쳐 간 자리가', '동네의 밝은 내일이 됩니다'], p: ['하나씩 고쳐 간 자리가', '동네의 밝은 내일이 됩니다'] } as Lines,
	lead: {
		d: ['벽은 열을 지키고, 지붕은 볕으로 전기를 만듭니다.', '에너지는 덜 쓰고 탄소 배출은 줄인 동네입니다.'],
		p: ['벽은 열을 지키고,', '지붕은 볕으로 전기를 만듭니다.', '에너지는 덜 쓰고 탄소 배출은 줄인 동네입니다.']
	} as Lines,
	spot: 'top-left' as Spot,
	ink: 'light' as Ink,
	alt: '해 질 녘, 고쳐진 같은 언덕 동네. 벽돌이 드러났던 집들까지 밝은 외단열 마감과 새 창으로 바뀌었고, 낡은 파란 지붕은 밝은 금속 지붕이 되었다. 여러 지붕에 태양광 패널이 얹혔고, 오른쪽 건물 옥상에는 태양광 그늘막과 작은 정원이 섰다. 계단길을 따라 어린나무와 화단이 섰다.'
};

/** The end, on the tracing paper: who the programme raises, its aim, its name. */
export const REVEAL = {
	lead: '이 내일을 함께 지을 사람을 기릅니다.',
	title: { d: ['탄소중립 건축의', '기술과 공간을 잇는', '융합 전문가 양성'], p: ['탄소중립 건축의', '기술과 공간을 잇는', '융합 전문가 양성'] } as Lines,
	alt: '해 질 녘의 같은 설계실 창. 트레이싱지 너머로 고쳐진 동네의 창마다 불이 켜졌고, 스탠드의 주황 불빛이 종이 아래를 데운다.'
};

export const DUSK_ALT = '해 질 녘의 언덕 동네. 하늘이 짙은 남색으로 바뀌고 창마다 불이 켜진다.';

export const ABOUT = {
	title: { d: ['허물지 않고 고쳐', '다시 쓰는 건물'], p: ['허물지 않고 고쳐', '다시 쓰는 건물'] } as Lines,
	body: [
		'그린리모델링은 오래된 건물을 허물지 않고 고쳐, 에너지는 덜 쓰고 탄소 배출은 줄이는 일입니다. 집부터 어린이집 · 도서관 · 보건소 · 경로당처럼 동네가 함께 쓰는 건물까지, 우리가 매일 머무는 건물이 그 대상입니다.'
	],
	door: { label: '교육과정 살펴보기', href: page('curriculum') },
	/** the five places of the walk, again: a press goes back to where the camera stood */
	stripLabel: '다섯 건물'
};

export type Notice = { kind: string; title: string; date: string };
export type Story = { title: string; date: string; excerpt: string; alt: string; photo: string };

export const NEWS = {
	title: '소식',
	stories: [
		{
			title: '다세대 주택 한 동을 두고, 단면부터 다시 그리다',
			date: '2026.12.04',
			excerpt: '과정생들이 한\u00a0조가\u00a0되어, 발코니\u00a0슬래브로 새는\u00a0열과 입면의\u00a0비례를 같은\u00a0단면\u00a0위에서 함께\u00a0검토했습니다.',
			alt: '작업대 위 동네 항공사진에 트레이싱지를 겹쳐 놓고, 벽 단면과 해의 각도를 연필로 그린 도면. 옆에 삼각 스케일과 낡은 도서관 사진이 놓여 있다.',
			photo: 'n1'
		},
		{
			title: '외단열 안에 앉힌 창, 현장에서 켜를 확인하다',
			date: '2026.11.21',
			excerpt: '공공건축물\u00a0그린리모델링\u00a0현장에서, 단열재와\u00a0창틀이\u00a0만나는\u00a0자리의 기밀\u00a0처리\u00a0순서를 켜별로\u00a0살폈습니다.',
			alt: '낡은 콘크리트 벽에 미네랄울 단열판을 고정하고, 그 단열층 안에 짙은 회색 새 창을 앉힌 시공 중의 창 둘레.',
			photo: 'n2'
		}
	] as Story[],
	storiesMore: { label: '뉴스 전체 보기', href: page('news/story') },
	notices: [
		{ kind: '모집', title: '2027학년도 1학기 과정 지원 안내', date: '2026.12.08' },
		{ kind: '행사', title: '겨울 과정 설명회 안내', date: '2026.12.02' },
		{ kind: '학사', title: '현장 답사 참가 신청', date: '2026.11.25' }
	] as Notice[],
	noticesMore: { label: '공지 전체 보기', href: page('news/notice') }
};

export const FOOTER = {
	columns: [
		{ head: '알아보기', links: [{ label: '그린리모델링이란?', href: page('gr') }, { label: '교육과정', href: page('curriculum') }] },
		{
			head: '소식',
			links: [
				{ label: '공지', href: page('news/notice') },
				{ label: '뉴스', href: page('news/story') },
				{ label: '활동', href: page('activity') }
			]
		},
		{ head: '지원', links: [{ label: '지원 안내', href: page('apply') }] }
	],
	/** parts of the site that have no page yet in the structure model: written, not linked */
	plain: ['사업단 소개', '참여 기관', '자주 묻는 질문']
};
