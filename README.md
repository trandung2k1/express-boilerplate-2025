1. Commit message

```js
| **Type**     | **Dùng khi nào**                                                                          |
| ------------ | ----------------------------------------------------------------------------------------- |
| **build**    | Thay đổi liên quan đến build system, toolchain (webpack, vite, docker, CI/CD pipeline).   |
| **chore**    | Việc vặt không ảnh hưởng đến code logic (xóa file thừa, update .gitignore, bump version). |
| **ci**       | Thay đổi CI config (GitHub Actions, GitLab CI, Jenkins).                                  |
| **docs**     | Chỉnh sửa tài liệu, README, comment code.                                                 |
| **feat**     | **Thêm mới tính năng** (ví dụ: thêm API, thêm màn hình mới).                              |
| **fix**      | **Sửa bug** trong code.                                                                   |
| **perf**     | Tối ưu performance mà không thay đổi behavior.                                            |
| **refactor** | Thay đổi code nhưng **không thêm tính năng, không sửa bug** (chỉ làm code sạch hơn).      |
| **revert**   | Revert commit trước đó.                                                                   |
| **style**    | Chỉ thay đổi về format/code style (indent, spacing, eslint fix).                          |
| **test**     | Thêm/chỉnh sửa test, không ảnh hưởng production code.                                     |
| **wip**      | Work in progress – commit tạm khi đang làm dở (không nên push lên main).                  |
| **merge**    | Commit khi merge branch (ít khi viết tay, thường git tự tạo).                             |
| **config**   | Thêm/chỉnh sửa config hệ thống, env, cấu hình app.                                        |
| **tweak**    | Tinh chỉnh nhỏ (UI, text, minor improvement).                                             |
| **migrate**  | Thêm/chạy migration database.                                                             |
| **setup**    | Khởi tạo cấu trúc project, setup ban đầu (eslint, prettier, typescript).                  |

```

2. Create file migration

```js
npx sequelize-cli migration:generate --name create-user-table
```

3. Create file seed

```js
npx sequelize-cli seed:generate --name create-mock-user
```

```js
const { email, password } = req.body;

// 1) Tìm user theo email
const user = await User.findOne({ where: { email } });

if (!user) {
  return res.status(404).json({ message: 'Email không tồn tại' });
}

// 2) So sánh password
const isMatch = await user.comparePassword(password);

if (!isMatch) {
  return res.status(400).json({ message: 'Sai mật khẩu' });
}

// 3) Nếu đúng → login ok
res.json({
  message: 'Login thành công',
  user: {
    id: user.id,
    email: user.email,
    fullName: user.fullName
  }
});
```
