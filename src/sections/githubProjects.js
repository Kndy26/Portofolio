const repositoriesUrl = 'https://api.github.com/users/Kndy26/repos?type=owner&sort=created&direction=desc&per_page=100'
const githubHeaders = { Accept: 'application/vnd.github+json' }

function getDemoUrl(homepage) {
  try {
    const url = new URL(homepage)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

export async function fetchGitHubProjects(signal) {
  const projects = new Map()
  let nextUrl = repositoriesUrl

  while (nextUrl) {
    const response = await fetch(nextUrl, {
      headers: githubHeaders,
      cache: 'no-cache',
      signal,
    })

    if (!response.ok) {
      throw new Error(`GitHub repositories request failed (${response.status})`)
    }

    const repositories = await response.json()

    for (const repo of repositories) {
      if (repo.private || !repo.topics?.includes('portfolio')) continue

      const category = repo.topics.includes('web')
        ? 'Web'
        : repo.topics.includes('mobile') ? 'Mobile' : 'Other'

      projects.set(repo.id, {
        id: `github-${repo.id}`,
        title: repo.name,
        description: repo.description,
        tech: repo.language ? [repo.language] : [],
        languagesUrl: repo.languages_url,
        category,
        github: repo.html_url,
        live: getDemoUrl(repo.homepage),
        size: 'small',
      })
    }

    nextUrl = response.headers.get('link')?.match(/<([^>]+)>;\s*rel="next"/)?.[1]
  }

  return [...projects.values()]
}

export async function fetchGitHubLanguages(url, signal) {
  if (!url) return null

  try {
    const response = await fetch(url, { headers: githubHeaders, signal })
    if (!response.ok) return null

    const languages = await response.json()
    return Object.entries(languages)
      .sort(([, firstBytes], [, secondBytes]) => secondBytes - firstBytes)
      .map(([language]) => language)
  } catch {
    return null
  }
}
