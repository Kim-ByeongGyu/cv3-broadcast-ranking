import { mkdir, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { loadEnvFile } from 'node:process'
import { fileURLToPath } from 'node:url'
import { LIVE_PLATFORM_NAMES } from './live-platform-names.mjs'

const PROJECT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SOURCE_URL = 'https://live.ecomm-data.com/assignment'
const API_BASE_URL = 'https://live.ecomm-data.com/api'
const OUTPUT_PATH = resolve(PROJECT_ROOT, 'src/data/broadcasts.json')
const ENV_PATH = resolve(PROJECT_ROOT, '.env.local')
const MAX_BROADCASTS = 10
const DEFAULT_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36'

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

function requireString(value, field) {
  assert(typeof value === 'string' && value.trim(), `${field} 값이 없습니다.`)
  return value.trim()
}

function requireNumber(value, field) {
  assert(typeof value === 'number' && Number.isFinite(value), `${field} 값이 숫자가 아닙니다.`)
  return value
}

function requireDateTime(value, field, pattern) {
  const text = String(value ?? '')
  assert(pattern.test(text), `${field} 형식이 올바르지 않습니다: ${text || '(빈 값)'}`)
  return text
}

function loadCookie() {
  try {
    loadEnvFile(ENV_PATH)
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }

  return requireString(
    process.env.LABANG_COOKIE,
    'LABANG_COOKIE (.env.local에 로그인된 요청의 Cookie 헤더를 입력해 주세요)',
  )
}

function loadUserAgent() {
  // 라방바는 로그인 세션을 요청 브라우저의 User-Agent와 함께 판정합니다.
  return process.env.LABANG_USER_AGENT?.trim() || DEFAULT_USER_AGENT
}

/** 인증 정보와 공통 헤더를 한곳에 모아 API 호출부를 단순하게 유지합니다. */
function createApiClient(cookie, userAgent) {
  return async function request(path, body = {}) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookie,
        Origin: 'https://live.ecomm-data.com',
        Referer: SOURCE_URL,
        'User-Agent': userAgent,
      },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      throw new Error(`내부 API 요청 실패: ${path} (HTTP ${response.status})`)
    }

    try {
      return await response.json()
    } catch {
      throw new Error(`내부 API 응답이 JSON 형식이 아닙니다: ${path}`)
    }
  }
}

function getTopBroadcasts(payload, label) {
  assert(payload && typeof payload === 'object', `${label} 응답 형식이 올바르지 않습니다.`)
  assert(Array.isArray(payload.list), `${label} 응답에 방송 목록이 없습니다.`)
  assert(payload.mask !== true, `${label} 수치가 잠겨 있습니다. 로그인 쿠키를 갱신해 주세요.`)
  assert(payload.list.length > 0, `${label} 방송이 한 건도 없습니다.`)
  return payload.list.slice(0, MAX_BROADCASTS)
}

function createCategoryLookup(cats) {
  assert(cats && typeof cats === 'object' && !Array.isArray(cats), '카테고리 응답 형식이 올바르지 않습니다.')
  return cats
}

function resolveCategoryName(categories, cid) {
  const category = categories[String(cid)]
  assert(category, `카테고리 ID ${cid}를 찾을 수 없습니다.`)

  const parent = category.pid ? categories[String(category.pid)] : category
  return requireString(parent?.name ?? category.name, `카테고리 ${cid} 이름`)
}

function normalizeLive(items, categories) {
  return items.map((item, index) => ({
    id: requireString(item.objectID, `라방 ${index + 1} ID`),
    rank: index + 1,
    title: requireString(item.title, `라방 ${index + 1} 제목`),
    channel: requireString(
      item.platform_name ?? LIVE_PLATFORM_NAMES[item.platform_id],
      `라방 ${index + 1} 플랫폼 이름`,
    ),
    category: resolveCategoryName(categories, item.cid),
    broadcastAt: requireDateTime(item.datetime_start, `라방 ${index + 1} 방송시간`, /^\d{10}$/),
    audienceMetric: requireNumber(item.visit_cnt, `라방 ${index + 1} 조회수`),
    salesCount: requireNumber(item.sales_cnt, `라방 ${index + 1} 판매량`),
    revenue: requireNumber(item.sales_amt, `라방 ${index + 1} 매출액`),
    productCount: requireNumber(item.product_cnt, `라방 ${index + 1} 상품수`),
  }))
}

function normalizeHomeShopping(items) {
  return items.map((item, index) => ({
    id: requireString(item.hsshow_id, `홈쇼핑 ${index + 1} ID`),
    rank: index + 1,
    title: requireString(item.hsshow_title, `홈쇼핑 ${index + 1} 제목`),
    channel: requireString(item.platform_name, `홈쇼핑 ${index + 1} 플랫폼 이름`),
    category: requireString(item.cat?.cat_name, `홈쇼핑 ${index + 1} 분류`),
    broadcastAt: requireDateTime(
      item.hsshow_datetime_start,
      `홈쇼핑 ${index + 1} 방송시간`,
      /^\d{12}$/,
    ),
    // 원본 과제 페이지도 홈쇼핑 시청률은 숫자 대신 준비 중 상태로 표시합니다.
    audienceMetric: null,
    salesCount: requireNumber(item.sales_cnt, `홈쇼핑 ${index + 1} 판매량`),
    revenue: requireNumber(item.sales_amt, `홈쇼핑 ${index + 1} 매출액`),
    productCount: requireNumber(item.item_cnt, `홈쇼핑 ${index + 1} 상품수`),
  }))
}

function validateUniqueIds(broadcasts) {
  const ids = broadcasts.map(({ id }) => id)
  assert(new Set(ids).size === ids.length, '방송 ID가 중복되었습니다.')
}

async function saveOutput(output) {
  const outputDirectory = dirname(OUTPUT_PATH)
  const temporaryPath = `${OUTPUT_PATH}.${process.pid}.tmp`

  await mkdir(outputDirectory, { recursive: true })

  try {
    await writeFile(temporaryPath, `${JSON.stringify(output, null, 2)}\n`, 'utf8')
    await rename(temporaryPath, OUTPUT_PATH)
  } finally {
    await rm(temporaryPath, { force: true })
  }
}

async function main() {
  const cookie = loadCookie()
  const request = createApiClient(cookie, loadUserAgent())

  const [livePayload, homeShoppingPayload, gnbPayload] = await Promise.all([
    request('/assignment/list', { type: 'lb' }),
    request('/assignment/list', { type: 'hs' }),
    request('/home/gnb'),
  ])

  const liveItems = getTopBroadcasts(livePayload, '라방')
  const homeShoppingItems = getTopBroadcasts(homeShoppingPayload, '홈쇼핑')
  const categories = createCategoryLookup(gnbPayload.cats)
  const live = normalizeLive(liveItems, categories)
  const homeShopping = normalizeHomeShopping(homeShoppingItems)

  validateUniqueIds([...live, ...homeShopping])

  const output = {
    metadata: {
      source: SOURCE_URL,
      collectedAt: new Date().toISOString(),
      method: 'authenticated-internal-api',
    },
    live,
    homeShopping,
  }

  // 검증이 끝난 결과만 원자적으로 교체해 실패 시 기존 JSON을 보존합니다.
  await saveOutput(output)

  console.log(`라방 ${live.length}개와 홈쇼핑 ${homeShopping.length}개를 저장했습니다.`)
  console.log(`출력: ${OUTPUT_PATH}`)
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error)
  console.error(`데이터 수집 실패: ${message}`)
  console.error('기존 broadcasts.json은 변경하지 않았습니다.')
  process.exitCode = 1
})
