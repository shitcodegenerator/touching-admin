<script setup lang="ts">
import { ref, watch } from 'vue'
import dayjs from 'dayjs'
import { ElMessage } from 'element-plus'
import http from '../../../request/http'
import { handlingStatusMap, handlingStatusOptions, MAX_NOTE_LENGTH } from '../constants'
import type { HandlingStatus, LandInterest } from '../types'

const props = defineProps<{ interest: LandInterest | null }>()
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ success: [] }>()

const status = ref<HandlingStatus>('pending')
const note = ref('')
const loading = ref(false)

const fmt = (d: string) => dayjs(d).format('YYYY-MM-DD HH:mm')

watch(open, (isOpen) => {
  if (!isOpen || !props.interest) return
  status.value = props.interest.handlingStatus ?? 'pending'
  note.value = props.interest.adminNote ?? ''
})

const submit = async () => {
  if (!props.interest) return
  loading.value = true
  try {
    await http.patch(`/land-post/admin/interests/${props.interest._id}`, {
      status: status.value,
      note: note.value.trim(),
    })
    ElMessage.success('已更新處理進度')
    open.value = false
    emit('success')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <el-dialog v-model="open" title="更新處理進度" width="520px" destroy-on-close>
    <template v-if="interest">
      <div class="text-sm text-gray-600 mb-4">
        <span class="font-medium text-gray-800">{{ interest.name }}</span>
        <span class="ml-2">{{ interest.phone || interest.lineId }}</span>
      </div>

      <el-form label-position="top">
        <el-form-item label="處理狀態">
          <el-radio-group v-model="status">
            <el-radio-button v-for="o in handlingStatusOptions" :key="o.value" :value="o.value">
              {{ o.label }}
            </el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="備註（例如：已電話聯繫、約看時間、仲介推銷）">
          <el-input
            v-model="note"
            type="textarea"
            :rows="4"
            :maxlength="MAX_NOTE_LENGTH"
            show-word-limit
          />
        </el-form-item>
      </el-form>

      <div v-if="interest.handlingLogs?.length">
        <div class="text-sm font-medium text-gray-700 mb-2">處理紀錄</div>
        <el-timeline class="max-h-60 overflow-y-auto pl-1">
          <el-timeline-item
            v-for="(log, idx) in [...interest.handlingLogs].reverse()"
            :key="idx"
            :timestamp="`${fmt(log.createdAt)}　${log.operator?.username ?? ''}`"
            placement="top"
          >
            <div class="text-sm">
              {{ handlingStatusMap[log.from]?.label ?? log.from }} → {{ handlingStatusMap[log.to]?.label ?? log.to }}
            </div>
            <div v-if="log.note" class="text-xs text-gray-500 whitespace-pre-wrap mt-1">{{ log.note }}</div>
          </el-timeline-item>
        </el-timeline>
      </div>
    </template>

    <template #footer>
      <el-button @click="open = false">取消</el-button>
      <el-button type="primary" :loading="loading" @click="submit">儲存</el-button>
    </template>
  </el-dialog>
</template>
