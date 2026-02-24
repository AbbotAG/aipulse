import Link from 'next/link';
import { ArrowLeft, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <div className="text-7xl mb-6">🤖</div>
        <h1 className="text-3xl font-bold text-neutral-900 dark:text-white mb-3">
          页面不存在
        </h1>
        <p className="text-neutral-500 dark:text-neutral-400 mb-8 max-w-md mx-auto">
          该文章可能已过期，或者链接有误。请返回首页查看最新资讯。
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors"
          >
            <ArrowLeft size={16} />
            返回首页
          </Link>
        </div>
      </div>
    </div>
  );
}
