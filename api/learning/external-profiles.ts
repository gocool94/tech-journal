import { getAuth } from '../../server/auth.js';

interface ExternalProfileRequest {
  provider?: 'leetcode' | 'codeforces' | 'github-private';
  handle?: string;
  token?: string;
}

export async function POST(request: Request): Promise<Response> {
  try {
    const auth = getAuth();
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user?.id) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = (await request.json().catch(() => ({}))) as ExternalProfileRequest;
    const provider = body.provider;
    const handle = String(body.handle || '').trim().replace(/^@/, '');

    if (provider === 'leetcode') {
      if (!handle || !/^[a-zA-Z0-9_-]{1,40}$/.test(handle)) {
        return Response.json({ error: 'Enter a valid LeetCode username.' }, { status: 400 });
      }
      const query = `
        query userProfile($username: String!) {
          matchedUser(username: $username) {
            username
            profile {
              ranking
              reputation
            }
            submitStatsGlobal {
              acSubmissionNum {
                difficulty
                count
              }
            }
            userCalendar {
              streak
              totalActiveDays
            }
          }
        }
      `;
      const res = await fetch('https://leetcode.com/graphql', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Referer: 'https://leetcode.com',
        },
        body: JSON.stringify({ query, variables: { username: handle } }),
      });

      if (!res.ok) {
        return Response.json({ error: `LeetCode returned HTTP ${res.status}` }, { status: 502 });
      }
      const json = (await res.json()) as {
        data?: {
          matchedUser?: {
            username?: string;
            profile?: { ranking?: number };
            submitStatsGlobal?: { acSubmissionNum?: Array<{ difficulty: string; count: number }> };
            userCalendar?: { streak?: number; totalActiveDays?: number };
          } | null;
        };
      };

      const matched = json.data?.matchedUser;
      if (!matched) {
        return Response.json({ error: `LeetCode user "${handle}" not found.` }, { status: 404 });
      }

      const counts = matched.submitStatsGlobal?.acSubmissionNum ?? [];
      const findDiff = (d: string) => counts.find((c) => c.difficulty === d)?.count ?? 0;

      return Response.json({
        provider: 'leetcode',
        data: {
          username: matched.username || handle,
          ranking: Number(matched.profile?.ranking) || 0,
          totalSolved: findDiff('All'),
          easySolved: findDiff('Easy'),
          mediumSolved: findDiff('Medium'),
          hardSolved: findDiff('Hard'),
          streak: Number(matched.userCalendar?.streak) || 0,
          totalActiveDays: Number(matched.userCalendar?.totalActiveDays) || 0,
          fetchedAt: new Date().toISOString(),
        },
      });
    }

    if (provider === 'codeforces') {
      if (!handle || !/^[a-zA-Z0-9_.-]{1,40}$/.test(handle)) {
        return Response.json({ error: 'Enter a valid Codeforces handle.' }, { status: 400 });
      }
      const [infoRes, statusRes] = await Promise.all([
        fetch(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`),
        fetch(`https://codeforces.com/api/user.status?handle=${encodeURIComponent(handle)}&from=1&count=120`),
      ]);

      const infoJson = (await infoRes.json().catch(() => null)) as {
        status?: string;
        comment?: string;
        result?: Array<{
          handle?: string;
          rating?: number;
          maxRating?: number;
          rank?: string;
          maxRank?: string;
        }>;
      } | null;

      if (!infoRes.ok || !infoJson || infoJson.status !== 'OK' || !infoJson.result?.[0]) {
        return Response.json(
          { error: infoJson?.comment || `Codeforces user "${handle}" not found.` },
          { status: 404 },
        );
      }

      const cfUser = infoJson.result[0];
      const statusJson = statusRes.ok
        ? ((await statusRes.json().catch(() => null)) as {
            status?: string;
            result?: Array<{
              verdict?: string;
              problem?: { contestId?: number; index?: string; name?: string };
            }>;
          } | null)
        : null;

      const acceptedSet = new Set<string>();
      for (const sub of statusJson?.result ?? []) {
        if (sub.verdict === 'OK' && sub.problem?.name) {
          acceptedSet.add(`${sub.problem.contestId ?? ''}:${sub.problem.index ?? ''}:${sub.problem.name}`);
        }
      }

      return Response.json({
        provider: 'codeforces',
        data: {
          username: cfUser.handle || handle,
          rating: Number(cfUser.rating) || 0,
          maxRating: Number(cfUser.maxRating) || 0,
          rank: cfUser.rank || 'unrated',
          recentAccepted: acceptedSet.size,
          fetchedAt: new Date().toISOString(),
        },
      });
    }

    if (provider === 'github-private') {
      const token = String(body.token || '').trim();
      if (!token) {
        return Response.json({ error: 'Provide a GitHub Personal Access Token (read:user / repo).' }, { status: 400 });
      }
      // Query viewer login + exact private+public contribution calendar via GitHub GraphQL API
      const gql = `
        query {
          viewer {
            login
            name
            avatarUrl
            url
            followers { totalCount }
            repositories(privacy: PUBLIC) { totalCount }
            allRepos: repositories { totalCount }
            contributionsCollection {
              totalCommitContributions
              restrictedContributionsCount
              contributionCalendar {
                totalContributions
                weeks {
                  contributionDays {
                    date
                    contributionCount
                  }
                }
              }
            }
          }
        }
      `;
      const ghRes = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Accept: 'application/vnd.github+json',
          'User-Agent': 'TechJournal-App',
        },
        body: JSON.stringify({ query: gql }),
      });

      if (!ghRes.ok) {
        return Response.json(
          { error: ghRes.status === 401 ? 'Invalid or expired GitHub token.' : `GitHub returned HTTP ${ghRes.status}` },
          { status: ghRes.status === 401 ? 401 : 502 },
        );
      }

      const ghJson = (await ghRes.json()) as {
        errors?: Array<{ message: string }>;
        data?: {
          viewer?: {
            login: string;
            name?: string;
            avatarUrl?: string;
            url: string;
            followers?: { totalCount: number };
            allRepos?: { totalCount: number };
            contributionsCollection?: {
              totalCommitContributions?: number;
              restrictedContributionsCount?: number;
              contributionCalendar?: {
                totalContributions?: number;
                weeks?: Array<{
                  contributionDays: Array<{ date: string; contributionCount: number }>;
                }>;
              };
            };
          };
        };
      };

      const v = ghJson.data?.viewer;
      if (!v) {
        return Response.json(
          { error: ghJson.errors?.[0]?.message || 'Could not read GitHub viewer profile.' },
          { status: 400 },
        );
      }

      const days =
        v.contributionsCollection?.contributionCalendar?.weeks?.flatMap((w) => w.contributionDays) ?? [];
      const dailyCommitCounts: Record<string, number> = {};
      let commits7d = 0;
      let commits30d = 0;
      const nowMs = Date.now();

      for (const d of days) {
        if (d.contributionCount > 0) {
          dailyCommitCounts[d.date] = d.contributionCount;
        }
        const ageMs = nowMs - new Date(`${d.date}T00:00:00Z`).getTime();
        if (ageMs >= 0 && ageMs <= 7 * 86_400_000) commits7d += d.contributionCount;
        if (ageMs >= 0 && ageMs <= 30 * 86_400_000) commits30d += d.contributionCount;
      }

      // Compute consecutive commit streak
      let streakDays = 0;
      for (let i = days.length - 1; i >= 0; i--) {
        if (days[i].contributionCount > 0) streakDays += 1;
        else if (streakDays > 0) break;
      }

      return Response.json({
        provider: 'github-private',
        data: {
          username: v.login,
          name: v.name || v.login,
          avatarUrl: v.avatarUrl || '',
          profileUrl: v.url,
          publicRepos: Number(v.allRepos?.totalCount) || 0,
          followers: Number(v.followers?.totalCount) || 0,
          commits7d,
          commits30d,
          pushEventsCount: Number(v.contributionsCollection?.totalCommitContributions) || commits30d,
          commitStreakDays: streakDays,
          dailyCommitCounts,
          recentCommits: [],
          topRepos: [],
          includesPrivateRepos: true,
          restrictedContributionsCount: Number(v.contributionsCollection?.restrictedContributionsCount) || 0,
          fetchedAt: new Date().toISOString(),
        },
      });
    }

    return Response.json({ error: 'Unsupported external profile provider.' }, { status: 400 });
  } catch (error) {
    console.error('[api/learning/external-profiles] POST error:', error);
    return Response.json({ error: 'Failed to sync external profile.' }, { status: 500 });
  }
}
