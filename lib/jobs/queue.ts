export type JobQueueName =
  | "email"
  | "notification"
  | "ai_task"
  | "report_generation"
  | "cleanup";
export type JobStatus = "pending" | "processing" | "completed" | "failed";

export interface BackgroundJob {
  id: string;
  queueName: JobQueueName;
  payload: Record<string, unknown>;
  status: JobStatus;
  attempts: number;
  maxAttempts: number;
  errorMessage?: string;
  scheduledAt: string;
  processedAt?: string;
  createdAt: string;
}

/**
 * Process-local in-memory queue.
 *
 * A durable provider/worker is not configured: jobs live only in this process
 * (lost on restart) and `processQueue()` merely advances pending jobs to
 * "completed" locally. It does not send email, run AI tasks, generate reports,
 * or perform cleanup side effects. Durable execution still requires a real
 * background worker.
 */
class BackgroundJobQueue {
  private jobsInMemory: BackgroundJob[] = [];

  public listJobs(filterStatus?: JobStatus): BackgroundJob[] {
    if (filterStatus) {
      return this.jobsInMemory.filter((job) => job.status === filterStatus);
    }
    return [...this.jobsInMemory];
  }

  public enqueue(
    queueName: JobQueueName,
    payload: Record<string, unknown>,
    maxAttempts = 5
  ): BackgroundJob {
    const job: BackgroundJob = {
      id: `job_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      queueName,
      payload,
      status: "pending",
      attempts: 0,
      maxAttempts,
      scheduledAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    this.jobsInMemory.unshift(job);
    return job;
  }

  public async processQueue(): Promise<{ processedCount: number; failedCount: number }> {
    let processedCount = 0;

    for (const job of this.jobsInMemory) {
      if (job.status !== "pending") {
        continue;
      }
      job.status = "processing";
      job.attempts += 1;
      job.processedAt = new Date().toISOString();
      job.status = "completed";
      processedCount += 1;
    }

    return { processedCount, failedCount: 0 };
  }

  public retryJob(_jobId: string): BackgroundJob | null {
    return null;
  }

  public purgeCompleted(): number {
    const before = this.jobsInMemory.length;
    this.jobsInMemory = this.jobsInMemory.filter(
      (job) => job.status !== "completed"
    );
    return before - this.jobsInMemory.length;
  }
}

export const backgroundJobQueue = new BackgroundJobQueue();
