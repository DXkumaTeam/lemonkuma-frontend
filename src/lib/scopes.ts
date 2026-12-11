export const SCOPE_COPY: Record<string, string> = {
	'profile.read': '读取资料',
	'records.read': '读取成绩',
	'records.write': '写入成绩',
	'sync.trigger': '触发同步'
};

export const SCOPE_DESCRIPTION: Record<string, string> = {
	'profile.read': '公开的玩家资料',
	'records.read': '全部成绩与牌子进度',
	'records.write': '导入成绩、修改记录',
	'sync.trigger': '让 Lemonkuma 登录你的水鱼/落雪账号同步'
};

export function scopeLabel(scope: string): string {
	return SCOPE_COPY[scope] ?? scope;
}

export function scopeDescription(scope: string): string {
	return SCOPE_DESCRIPTION[scope] ?? '';
}
