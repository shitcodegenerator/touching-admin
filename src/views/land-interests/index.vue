<script setup lang="ts">
import { ref, onMounted } from 'vue'
import dayjs from 'dayjs'
import http from '../../request/http'
import { typeMap, areaUnitMap } from '../land-posts/constants'
import type { Member } from '../land-posts/types'
import { handlingStatusMap, handlingStatusOptions, PAGE_SIZE } from './constants'
import type { InterestPostSummary, LandInterest, StatusCounts } from './types'
import InterestHandleDialog from './components/InterestHandleDialog.vue'

const ALL_TAB = 'all'

const activeTab = ref<string>('pending')
const keyword = ref('')
const items = ref<LandInterest[]>([])
const total = ref(0)
const statusCounts = ref<StatusCounts | null>(null)
const currentPage = ref(1)
const loading = ref(false)

const dialogOpen = ref(false)
const editing = ref<LandInterest | null>(null)

const fmt = (d: string) => dayjs(d).format('YYYY-MM-DD HH:mm')

const asPost = (row: LandInterest): InterestPostSummary | null =>
  row.landPostId && typeof row.landPostId === 'object' ? row.landPostId : null

const asMember = (row: LandInterest): Member | null =>
  row.userId && typeof row.userId === 'object' ? row.userId : null

const postLocation = (post: InterestPostSummary) =>
  `${post.city ?? ''}${post.district ?? ''}${post.section ? ` ${post.section}` : ''}` || '-'

const postArea = (post: InterestPostSummary) =>
  post.landArea ? `${post.landArea} ${areaUnitMap[post.landAreaUnit ?? 'ping'] ?? ''}` : '-'

const statusOf = (row: LandInterest) => handlingStatusMap[row.handlingStatus ?? 'pending']

const fetchItems = async () => {
  loading.value = true
  try {
    const res = await http.get('/land-post/admin/interests', {
      params: {
        page: currentPage.value,
        limit: PAGE_SIZE,
        status: activeTab.value === ALL_TAB ? undefined : activeTab.value,
        q: keyword.value.trim() || undefined,
      },
    })
    items.value = res.data.data
    total.value = res.data.meta?.total ?? 0
    statusCounts.value = res.data.meta?.statusCounts ?? null
  } finally {
    loading.value = false
  }
}

const search = () => {
  currentPage.value = 1
  fetchItems()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchItems()
}

const openDialog = (row: LandInterest) => {
  editing.value = row
  dialogOpen.value = true
}

onMounted(fetchItems)
</script>

<template>
  <div>
    <div class="bg-white rounded-lg shadow-sm p-6 mb-4">
      <h1 class="text-xl font-bold text-gray-800 mb-1">興趣諮詢</h1>
      <p class="text-sm text-gray-500 mb-4">
        會員在前台土地案件頁按「我有興趣」送出的諮詢（同時會寄「【土地興趣諮詢】」通知信）。聯繫後在這裡標記處理進度。
      </p>
      <div class="flex flex-wrap items-center gap-3">
        <el-input
          v-model="keyword"
          class="!w-72"
          clearable
          placeholder="姓名、電話、LINE 或需求內容"
          @keyup.enter="search"
          @clear="search"
        />
        <el-button type="primary" @click="search">查詢</el-button>
      </div>
    </div>

    <div class="bg-white rounded-lg shadow-sm p-6">
      <el-tabs v-model="activeTab" @tab-change="search">
        <el-tab-pane v-for="o in handlingStatusOptions" :key="o.value" :name="o.value">
          <template #label>
            {{ o.label }}
            <span v-if="statusCounts" class="ml-1 text-xs text-gray-400">({{ statusCounts[o.value] }})</span>
          </template>
        </el-tab-pane>
        <el-tab-pane label="全部" :name="ALL_TAB" />
      </el-tabs>

      <el-table :data="items" v-loading="loading" stripe>
        <el-table-column label="送出時間" width="150">
          <template #default="{ row }">{{ fmt(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="申請人" min-width="180">
          <template #default="{ row }">
            <div class="font-medium text-gray-800">{{ row.name }}</div>
            <div v-if="row.phone" class="text-xs">電話：{{ row.phone }}</div>
            <div v-if="row.lineId" class="text-xs">LINE：{{ row.lineId }}</div>
            <div v-if="asMember(row)?.email" class="text-xs text-gray-400">{{ asMember(row)?.email }}</div>
          </template>
        </el-table-column>
        <el-table-column label="需求說明" min-width="240">
          <template #default="{ row }">
            <div class="text-sm whitespace-pre-wrap break-all">{{ row.message }}</div>
            <el-tag v-if="row.emailError" size="small" type="danger" class="mt-1" :title="row.emailError" disable-transitions>
              通知信寄送失敗
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="感興趣的案件" min-width="220">
          <template #default="{ row }">
            <template v-if="asPost(row)">
              <div class="text-sm">
                <el-tag size="small" effect="plain" disable-transitions>{{ typeMap[asPost(row)!.type] ?? asPost(row)!.type }}</el-tag>
                <span class="ml-1">{{ postLocation(asPost(row)!) }}</span>
              </div>
              <div class="text-xs text-gray-500 mt-1">面積 {{ postArea(asPost(row)!) }}｜預算 {{ asPost(row)!.priceBudget || '-' }}</div>
              <div class="text-xs text-gray-400 font-mono">{{ asPost(row)!._id }}</div>
            </template>
            <span v-else class="text-xs text-gray-400">案件已刪除</span>
          </template>
        </el-table-column>
        <el-table-column label="處理進度" width="200">
          <template #default="{ row }">
            <el-tag size="small" :type="statusOf(row).tag" disable-transitions>{{ statusOf(row).label }}</el-tag>
            <div v-if="row.adminNote" class="text-xs text-gray-500 mt-1 line-clamp-2" :title="row.adminNote">
              {{ row.adminNote }}
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="110" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="primary" plain @click="openDialog(row)">更新進度</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="flex justify-end mt-4">
        <el-pagination
          v-model:current-page="currentPage"
          :page-size="PAGE_SIZE"
          :total="total"
          layout="total, prev, pager, next"
          @current-change="handlePageChange"
        />
      </div>
    </div>

    <InterestHandleDialog v-model:open="dialogOpen" :interest="editing" @success="fetchItems" />
  </div>
</template>
