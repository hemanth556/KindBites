import { useRef, useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import ProfileAvatar from "../Common/ProfileAvatar";
import profileService from "../../services/profileService";
import { getMe, updateAuthUser } from "../../features/auth/authSlice";

const photoTypes = ["image/jpeg", "image/png", "image/webp"];
const photoSizeLimit = 5 * 1024 * 1024;

export default function ProfileHeader({ profile, role, photoUrl, hasPhoto }) {
  const dispatch = useDispatch();
  const input = useRef(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function changePhoto(file) {
    if (pending) return;
    setError("");
    if (file && (!photoTypes.includes(file.type) || file.size > photoSizeLimit)) {
      setError("Choose a JPG, PNG or WEBP photo up to 5 MB.");
      return;
    }
    setPending(true);
    try {
      const result = file ? await profileService.uploadPhoto(file) : await profileService.removePhoto();
      dispatch(updateAuthUser(result.user));
      toast.success(file ? "Profile photo saved." : "Profile photo removed.");
    } catch (failure) {
      if (failure.response?.status === 409) dispatch(getMe());
      setError(failure.response?.data?.message || "Unable to update your profile photo. Try again.");
    } finally {
      setPending(false);
    }
  }

  function selectPhoto(event) {
    const file = event.currentTarget.files[0];
    event.currentTarget.value = "";
    if (file) changePhoto(file);
  }

  return (
    <div className="kb-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-4 sm:gap-5">
        <ProfileAvatar name={profile.name} src={photoUrl} className="kb-avatar-profile" />

        <div className="min-w-0 flex-1 wrap-anywhere">
          <h2 className="text-xl font-bold text-gray-800">
            {profile.name}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {profile.email}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium capitalize text-green-700">
              {role} Account
            </span>

          </div>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <input
          ref={input}
          type="file"
          accept={photoTypes.join(",")}
          aria-label="Choose a profile photo"
          onChange={selectPhoto}
          hidden
        />
        <button type="button" className="kb-button" disabled={pending} onClick={() => input.current?.click()}>
          <Camera size={17} aria-hidden="true" /> {hasPhoto ? "Change photo" : "Upload photo"}
        </button>
        {hasPhoto && (
          <button type="button" className="kb-button" disabled={pending} onClick={() => changePhoto(null)}>
            <Trash2 size={17} aria-hidden="true" /> Remove photo
          </button>
        )}
      </div>
      {pending && <p role="status" className="mt-2 text-sm text-gray-600">Saving profile photo…</p>}
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}
